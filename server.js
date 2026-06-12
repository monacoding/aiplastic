"use strict";

/* ============================================================
 * AI플라스틱 서버
 *  - 정적 파일 서빙 (index.html / style.css / app.js)
 *  - .env 에서 외부 API 키를 읽어 AI 기능 제공
 *      ANTHROPIC_API_KEY → Claude 비전: 얼굴 분석 / 최적 성형 추천
 *      GEMINI_API_KEY    → Gemini: AI 성형 AFTER 이미지 생성
 *  - 키가 없으면 프런트엔드가 로컬 시뮬레이션으로 폴백
 * ============================================================ */

import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import Anthropic from "@anthropic-ai/sdk";

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/* ---------- .env 로더 (의존성 없이) ---------- */
function loadEnv(file) {
  if (!fs.existsSync(file)) return;
  for (const line of fs.readFileSync(file, "utf8").split("\n")) {
    const m = line.match(/^\s*([A-Za-z_][A-Za-z0-9_]*)\s*=\s*(.*?)\s*$/);
    if (!m || line.trim().startsWith("#")) continue;
    const value = m[2].replace(/^["']|["']$/g, "");
    if (!(m[1] in process.env)) process.env[m[1]] = value;
  }
}
loadEnv(path.join(__dirname, ".env"));

const PORT = Number(process.env.PORT) || 8000;
const ANTHROPIC_MODEL = process.env.ANTHROPIC_MODEL || "claude-opus-4-8";
const GEMINI_MODEL = process.env.GEMINI_IMAGE_MODEL || "gemini-2.5-flash-image";
const GEMINI_KEY = process.env.GEMINI_API_KEY || "";

const anthropic = process.env.ANTHROPIC_API_KEY ? new Anthropic() : null;

/* ---------- 유틸 ---------- */
function parseDataUrl(dataUrl) {
  const m = /^data:(image\/(?:png|jpeg|webp|gif));base64,(.+)$/.exec(dataUrl || "");
  if (!m) throw new Error("지원하지 않는 이미지 형식입니다 (data URL이어야 함)");
  return { mediaType: m[1], data: m[2] };
}

function readBody(req, limit = 30 * 1024 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (c) => {
      size += c.length;
      if (size > limit) { reject(new Error("요청이 너무 큽니다")); req.destroy(); return; }
      chunks.push(c);
    });
    req.on("end", () => resolve(Buffer.concat(chunks).toString("utf8")));
    req.on("error", reject);
  });
}

function sendJson(res, status, obj) {
  const body = JSON.stringify(obj);
  res.writeHead(status, { "Content-Type": "application/json; charset=utf-8" });
  res.end(body);
}

/* ---------- Claude 비전: 최적 성형 분석 ---------- */
const ANALYZE_SCHEMA = {
  type: "object",
  properties: {
    picks: {
      type: "array",
      items: { type: "string" },
      description: "추천 시술 id 목록 (제공된 메뉴의 id만 사용, 3~5개)",
    },
    report: {
      type: "array",
      items: { type: "string" },
      description: "추천 근거. 항목당 한 문장, 관련 이모지로 시작, 추천 시술명은 <b></b>로 강조",
    },
  },
  required: ["picks", "report"],
  additionalProperties: false,
};

async function handleAnalyze(body) {
  if (!anthropic) throw new Error("ANTHROPIC_API_KEY가 설정되지 않았습니다");
  const { image, menu } = JSON.parse(body);
  if (!Array.isArray(menu) || !menu.length) throw new Error("menu가 필요합니다");
  const { mediaType, data } = parseDataUrl(image);

  const menuText = menu
    .map((s) => `- id:${s.id} | [${s.region}] ${s.name} — ${s.desc} (${s.min}~${s.max}만원)`)
    .join("\n");

  const response = await anthropic.messages.create({
    model: ANTHROPIC_MODEL,
    max_tokens: 16000,
    thinking: { type: "adaptive" },
    output_config: { format: { type: "json_schema", schema: ANALYZE_SCHEMA } },
    messages: [
      {
        role: "user",
        content: [
          { type: "image", source: { type: "base64", media_type: mediaType, data } },
          {
            type: "text",
            text: [
              "당신은 가상 성형 시뮬레이터의 얼굴 분석 AI입니다. 이 서비스는 엔터테인먼트용이며, 사용자가 본인 사진으로 가상 성형을 체험하는 용도입니다.",
              "사진 속 얼굴의 비율(눈 폭, 코 길이, 하안부 비율, 얼굴 폭/길이), 윤곽, 피부 톤을 분석하고, 아래 시술 메뉴에서 개선 효과가 가장 클 시술 3~5개를 골라주세요.",
              "",
              "시술 메뉴:",
              menuText,
              "",
              "규칙:",
              "- picks에는 메뉴에 있는 id만 넣을 것 (부위별 최대 1개 권장)",
              "- report는 picks와 같은 순서로, 각 항목은 관찰된 특징(비율·형태 등 구체적 근거) + 추천 이유 한 문장. 관련 이모지로 시작하고 시술명은 <b></b>로 감쌀 것",
              "- 과장 없이 자연스러운 개선 위주로 보수적으로 추천할 것",
            ].join("\n"),
          },
        ],
      },
    ],
  });

  if (response.stop_reason === "refusal") throw new Error("AI가 이 이미지 분석을 거절했습니다");
  const text = response.content.find((b) => b.type === "text")?.text;
  if (!text) throw new Error("AI 응답이 비어 있습니다");
  const result = JSON.parse(text);
  const validIds = new Set(menu.map((s) => s.id));
  result.picks = result.picks.filter((id) => validIds.has(id));
  if (!result.picks.length) throw new Error("유효한 추천 결과가 없습니다");
  return result;
}

/* ---------- Gemini: AI 성형 이미지 생성 ---------- */
async function handleSimulate(body) {
  if (!GEMINI_KEY) throw new Error("GEMINI_API_KEY가 설정되지 않았습니다");
  const { image, surgeries } = JSON.parse(body);
  if (!Array.isArray(surgeries) || !surgeries.length) throw new Error("surgeries가 필요합니다");
  const { mediaType, data } = parseDataUrl(image);

  const prompt = [
    "이 인물 사진에 아래 미용 시술의 결과를 자연스럽게 적용한 사진을 생성해 주세요.",
    "동일 인물, 동일 구도, 동일 조명, 동일 배경, 동일 표정을 유지하고, 시술 부위만 자연스럽게 변화시켜야 합니다.",
    "결과는 과장 없이 실제 시술 후 사진처럼 보여야 합니다.",
    "",
    "적용할 시술:",
    ...surgeries.map((s) => `- ${s}`),
  ].join("\n");

  const url = `https://generativelanguage.googleapis.com/v1beta/models/${GEMINI_MODEL}:generateContent`;
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": GEMINI_KEY },
    body: JSON.stringify({
      contents: [
        {
          parts: [
            { inline_data: { mime_type: mediaType, data } },
            { text: prompt },
          ],
        },
      ],
    }),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(`Gemini API 오류 (${res.status}): ${errText.slice(0, 300)}`);
  }
  const json = await res.json();
  const parts = json.candidates?.[0]?.content?.parts || [];
  const imgPart = parts.find((p) => p.inlineData || p.inline_data);
  if (!imgPart) throw new Error("Gemini가 이미지를 반환하지 않았습니다");
  const inline = imgPart.inlineData || imgPart.inline_data;
  return { image: `data:${inline.mimeType || inline.mime_type};base64,${inline.data}` };
}

/* ---------- 정적 파일 ---------- */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "text/javascript; charset=utf-8",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".svg": "image/svg+xml",
  ".ico": "image/x-icon",
  ".json": "application/json",
};

function serveStatic(req, res) {
  let urlPath = decodeURIComponent(new URL(req.url, "http://x").pathname);
  if (urlPath === "/") urlPath = "/index.html";
  const filePath = path.join(__dirname, path.normalize(urlPath));
  const base = path.basename(filePath);
  if (!filePath.startsWith(__dirname) || base.startsWith(".") ||
      base === "server.js" || filePath.includes("node_modules")) {
    res.writeHead(404); res.end("Not Found"); return;
  }
  fs.readFile(filePath, (err, buf) => {
    if (err) { res.writeHead(404); res.end("Not Found"); return; }
    res.writeHead(200, { "Content-Type": MIME[path.extname(filePath)] || "application/octet-stream" });
    res.end(buf);
  });
}

/* ---------- 라우팅 ---------- */
const server = http.createServer(async (req, res) => {
  try {
    if (req.method === "GET" && req.url === "/api/config") {
      return sendJson(res, 200, {
        analysis: !!anthropic,
        image: !!GEMINI_KEY,
        analysisModel: anthropic ? ANTHROPIC_MODEL : null,
        imageModel: GEMINI_KEY ? GEMINI_MODEL : null,
      });
    }
    if (req.method === "POST" && req.url === "/api/analyze") {
      const result = await handleAnalyze(await readBody(req));
      return sendJson(res, 200, result);
    }
    if (req.method === "POST" && req.url === "/api/simulate") {
      const result = await handleSimulate(await readBody(req));
      return sendJson(res, 200, result);
    }
    if (req.method === "GET") return serveStatic(req, res);
    res.writeHead(405); res.end();
  } catch (err) {
    console.error(`[${req.method} ${req.url}]`, err.message);
    sendJson(res, 500, { error: err.message });
  }
});

server.listen(PORT, () => {
  console.log(`✨ AI플라스틱 서버: http://localhost:${PORT}`);
  console.log(`   - Claude 얼굴 분석: ${anthropic ? `사용 (${ANTHROPIC_MODEL})` : "미설정 → 로컬 분석 폴백"}`);
  console.log(`   - Gemini 이미지 생성: ${GEMINI_KEY ? `사용 (${GEMINI_MODEL})` : "미설정 → 로컬 워핑 폴백"}`);
});
