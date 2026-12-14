import http from "node:http";
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DATA_DIR = path.join(__dirname, "data");
const CONTENT_FILE = path.join(DATA_DIR, "site-content.json");
const SECRETS_FILE = path.join(DATA_DIR, "secrets.json");
const MESSAGES_FILE = path.join(DATA_DIR, "messages.json");
const ANALYTICS_FILE = path.join(DATA_DIR, "analytics.json");

/* ==================== ENV LOADER ==================== */
function loadDotEnv() {
  const envPath = path.join(__dirname, ".env");
  if (!fs.existsSync(envPath)) return;
  const lines = fs.readFileSync(envPath, "utf8").split(/\r?\n/);
  for (const raw of lines) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const eq = line.indexOf("=");
    if (eq === -1) continue;
    const key = line.slice(0, eq).trim();
    let val = line.slice(eq + 1).trim();
    if ((val.startsWith('"') && val.endsWith('"')) || (val.startsWith("'") && val.endsWith("'"))) {
      val = val.slice(1, -1);
    }
    if (key && !(key in process.env)) process.env[key] = val;
  }
}
loadDotEnv();

const PORT = Number(process.env.PORT || 4173);
const HOST = process.env.HOST || (process.env.PORT ? "0.0.0.0" : "127.0.0.1");
const COOKIE_NAME = "lc_admin_session";
const SESSION_TTL_MS = 1000 * 60 * 60 * 12; // 12 hours

/* ==================== JSON STORAGE HELPERS ==================== */
fs.mkdirSync(DATA_DIR, { recursive: true });

function readJson(file, fallback) {
  try {
    if (!fs.existsSync(file)) return fallback;
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return fallback;
  }
}

function writeJson(file, data) {
  fs.writeFileSync(file, JSON.stringify(data, null, 2), "utf8");
}

function getSecrets() {
  const saved = readJson(SECRETS_FILE, {});
  const sessionSecret = saved.sessionSecret || process.env.SESSION_SECRET || crypto.randomBytes(32).toString("hex");
  if (!saved.sessionSecret && !process.env.SESSION_SECRET) {
    saved.sessionSecret = sessionSecret;
    writeJson(SECRETS_FILE, saved);
  }
  return {
    adminPassword: saved.adminPassword || process.env.ADMIN_PASSWORD || "",
    sessionSecret,
    nvidiaApiKey: saved.nvidiaApiKey || process.env.NVIDIA_API_KEY || "",
    nvidiaBaseUrl: saved.nvidiaBaseUrl || process.env.NVIDIA_BASE_URL || "https://integrate.api.nvidia.com/v1"
  };
}

function maskKey(key) {
  if (!key) return "";
  if (key.length <= 10) return "••••••••";
  return `${key.slice(0, 6)}••••••••${key.slice(-4)}`;
}

function bumpAnalytics(field) {
  const stats = readJson(ANALYTICS_FILE, { pageViews: 0, aiChats: 0, contactMessages: 0, lastVisitAt: null });
  stats[field] = (stats[field] || 0) + 1;
  stats.lastVisitAt = new Date().toISOString();
  writeJson(ANALYTICS_FILE, stats);
  return stats;
}

/* ==================== AUTH & SESSION (HMAC-SHA256) ==================== */
function signSession(secret) {
  const exp = Date.now() + SESSION_TTL_MS;
  const payload = Buffer.from(JSON.stringify({ role: "admin", exp })).toString("base64url");
  const sig = crypto.createHmac("sha256", secret).update(payload).digest("base64url");
  return `${payload}.${sig}`;
}

function verifySession(req) {
  const cookieHeader = req.headers.cookie || "";
  const match = cookieHeader.split(";").map((s) => s.trim()).find((s) => s.startsWith(`${COOKIE_NAME}=`));
  if (!match) return false;
  const token = decodeURIComponent(match.slice(COOKIE_NAME.length + 1));
  const [payload, sig] = token.split(".");
  if (!payload || !sig) return false;

  const { sessionSecret } = getSecrets();
  const expected = crypto.createHmac("sha256", sessionSecret).update(payload).digest("base64url");
  const a = Buffer.from(sig);
  const b = Buffer.from(expected);
  if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return false;

  try {
    const parsed = JSON.parse(Buffer.from(payload, "base64url").toString("utf8"));
    return parsed.role === "admin" && typeof parsed.exp === "number" && parsed.exp > Date.now();
  } catch {
    return false;
  }
}

function safeEqual(a, b) {
  const ha = crypto.createHash("sha256").update(String(a)).digest();
  const hb = crypto.createHash("sha256").update(String(b)).digest();
  return crypto.timingSafeEqual(ha, hb);
}

/* ==================== SIMPLE PER-IP RATE LIMITER ==================== */
const rateMap = new Map();
function checkRateLimit(ip, maxPerMin = 20) {
  const now = Date.now();
  const entry = rateMap.get(ip) || { count: 0, resetAt: now + 60_000 };
  if (now > entry.resetAt) {
    entry.count = 0;
    entry.resetAt = now + 60_000;
  }
  entry.count++;
  rateMap.set(ip, entry);
  return entry.count <= maxPerMin;
}

/* ==================== NVIDIA NIM CLIENT + FALLBACK ==================== */
function buildContextPrompt(content, { lang = "en", project = null } = {}) {
  const p = content.profile || {};
  const projectLines = (content.projects || [])
    .map((pr) => `- ${pr.title}${pr.url ? ` (${pr.url})` : ""}: ${pr.summary} [Stack: ${(pr.tags || []).join(", ")}]`)
    .join("\n");

  const langRule = lang === "de"
    ? "LANGUAGE RULE: Reply in natural, polite German (Deutsch). Keep it to 2-3 short, clear sentences."
    : "LANGUAGE RULE: Reply in natural, plain human English. Keep it to 2-3 short, clear sentences.";

  const projectFocus = project
    ? `\nFOCUSED PROJECT CONTEXT:\nTitle: ${project.title}\nRole: ${project.role}\nURL: ${project.url || "N/A"}\nSummary: ${project.summary}\nArchitecture: ${(project.diagram || []).join(" -> ")}\nHighlights: ${(project.highlights || []).join(" | ")}\nStack: ${(project.tags || []).join(", ")}\nAnswer specifically about this project.`
    : "";

  return [
    content.ai?.systemPrompt || "You are Lokesh Chamakuri's concise, natural portfolio assistant.",
    "",
    "CURRENT PORTFOLIO FACTS:",
    `Name: ${p.name || "Lokesh Chamakuri"}`,
    `Location: ${p.location || "Spandau, Berlin, Germany"}`,
    `Availability: ${p.availability || "Data Scientist & Full-Stack Software Engineer based in Berlin, open to on-site, hybrid, or remote opportunities"}`,
    `Email: ${p.email || "chamakurilokeshde@gmail.com"}`,
    `Projects:\n${projectLines}`,
    projectFocus,
    langRule,
    "Strict rule: Never invent experience and never output any phone number."
  ].join("\n");
}

function localFallbackReply(question, content, { lang = "en", project = null } = {}) {
  const q = question.toLowerCase();
  const p = content.profile || {};

  if (project) {
    if (lang === "de") {
      return `${project.title} wurde mit ${(project.tags || []).slice(0, 4).join(", ")} umgesetzt. ${project.summary}`;
    }
    return `${project.title} was built using ${(project.tags || []).slice(0, 4).join(", ")}. ${project.summary}`;
  }

  if (lang === "de") {
    if (/roledost/.test(q)) return "Roledost (roledost.app) ist eine Bewerbungsplattform von Lokesh, die echte Lebensläufe mit geprüften Stellen abgleicht, Ghost-Jobs herausfiltert und Visa- sowie Sprachanforderungen prüft.";
    if (/iq\s*earner|exam|quiz|prüfung/.test(q)) return "IQ Earners (iqearners.online) ist eine Lern- und Prüfungsplattform mit 60 Kursen, 796 Lektionen, täglichen Quizzen und verifizierbaren Zertifikaten.";
    if (/berlin|karriere|verfügbar|stelle/.test(q)) return "Lokesh lebt in Berlin und ist offen für spannende Positionen in Full-Stack Software Engineering, Data Science und AI-Produktentwicklung.";
    if (/skill|python|data|ml|power bi|next|react|docker/.test(q)) return "Lokesh verbindet Full-Stack-Entwicklung (Next.js, React, TypeScript, Node.js, Supabase, PostgreSQL, Docker) mit Data Science (Python, pandas, scikit-learn, SQL, Power BI).";
    return "Lokesh studiert M.Sc. Data Science in Berlin und hat vier Live-Webplattformen (Roledost, IQ Earners, Helloooo und Sri Kamala Hospital) sowie Power-BI- und ML-Projekte umgesetzt. Kontakt: chamakurilokeshde@gmail.com.";
  }

  if (/documind|rag|bm25|tf-?idf|nlp/.test(q)) {
    return "DocuMind AI (github.com/chamakurilokesh866/documind-ai) is an offline-first bilingual EN/DE RAG assistant built in pure Python with hybrid BM25 + TF-IDF retrieval (RRF), inline citations, confidence-based abstention, Web UI/API, Docker, and 45 passing tests.";
  }
  if (/roledost/.test(q)) {
    return "Roledost (roledost.app) is a job-application platform Lokesh built that matches real CVs to verified openings, filters out ghost jobs, checks visa requirements, and supports 10 to 30 tailored applications a day.";
  }
  if (/iq\s*earner|exam|quiz/.test(q)) {
    return "IQ Earners (iqearners.online) is an exam prep site with 60 courses, 796 lessons, timed daily quizzes, offline practice packs, proctored mocks, and verifiable certificates.";
  }
  if (/helloooo|video|webrtc/.test(q)) {
    return "Helloooo (helloooo.site) is a real-time anonymous video chat and voice rooms platform built with Next.js, WebRTC, WebSockets, and safety checks.";
  }
  if (/hospital|kamala|health/.test(q)) {
    return "Sri Kamala Hospital (srikamalahospital.online) is a bilingual Telugu and English hospital portal for Suryapet with online OP token booking, 100+ lab test prices, pharmacy ordering, and a symptom helper.";
  }
  if (/berlin|availab|career|role|hire/.test(q)) {
    return `Lokesh is based in ${p.location || "Berlin, Germany"} and open to Software Engineering, Data Science, and AI product opportunities (on-site in Berlin, hybrid, or remote).`;
  }
  if (/skill|python|data|ml|power bi|next|react|docker/.test(q)) {
    return "Lokesh works across full-stack web development (Next.js, React, TypeScript, Node.js, Supabase, PostgreSQL, Docker) and data science (Python, pandas, scikit-learn, SQL, Power BI, DAX).";
  }
  if (/contact|email|phone|hire|reach/.test(q)) {
    return `You can reach Lokesh at ${p.email || "chamakurilokeshde@gmail.com"} or on LinkedIn. His phone number is kept private online and shared directly once you connect.`;
  }
  return "Lokesh is an M.Sc. Data Science student in Berlin who has built 4 live web platforms (Roledost, IQ Earners, Helloooo, and Sri Kamala Hospital) alongside Power BI and machine learning projects.";
}

async function queryNvidia(messages, content, options = {}) {
  const { nvidiaApiKey, nvidiaBaseUrl } = getSecrets();
  const model = content.ai?.model || process.env.NVIDIA_MODEL || "meta/llama-3.1-8b-instruct";
  const lastUser = [...messages].reverse().find((m) => m.role === "user")?.content || "";

  if (!nvidiaApiKey) {
    return {
      reply: localFallbackReply(lastUser, content, options),
      provider: "local-fallback",
      model: "fallback"
    };
  }

  const endpoint = `${nvidiaBaseUrl.replace(/\/+$/, "")}/chat/completions`;
  const payload = {
    model,
    temperature: typeof options.temperature === "number" ? options.temperature : (typeof content.ai?.temperature === "number" ? content.ai.temperature : 0.45),
    max_tokens: typeof options.maxTokens === "number" ? options.maxTokens : (typeof content.ai?.maxTokens === "number" ? content.ai.maxTokens : 240),
    messages: [
      { role: "system", content: options.customSystemPrompt || buildContextPrompt(content, options) },
      ...messages.slice(-6).map((m) => ({
        role: m.role === "assistant" ? "assistant" : "user",
        content: String(m.content || "").slice(0, 2200)
      }))
    ]
  };

  const resp = await fetch(endpoint, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${nvidiaApiKey}`
    },
    body: JSON.stringify(payload)
  });

  if (!resp.ok) {
    const errText = await resp.text().catch(() => "");
    throw new Error(`NVIDIA NIM HTTP ${resp.status}: ${errText.slice(0, 220)}`);
  }

  const json = await resp.json();
  const reply = json?.choices?.[0]?.message?.content?.trim();
  if (!reply) throw new Error("Empty response from NVIDIA NIM");
  return { reply, provider: "nvidia-nim", model };
}

function localFitCheck(jobDescription, content, lang = "en") {
  const jd = jobDescription.toLowerCase();
  const skillBank = [
    ["TypeScript", /typescript|\bts\b/],
    ["JavaScript", /javascript|\bjs\b/],
    ["Next.js / React", /next\.?js|react|frontend|full[- ]?stack/],
    ["Node.js / REST APIs", /node\.?js|backend|rest\s*api|api/],
    ["Python", /python/],
    ["pandas / scikit-learn (ML)", /pandas|numpy|scikit|machine learning|\bml\b|data science/],
    ["SQL / PostgreSQL", /\bsql\b|postgres|mysql|database|supabase/],
    ["Power BI / Excel / KPIs", /power\s*bi|dax|excel|dashboard|kpi|analytics|reporting/],
    ["Docker / AWS / Git", /docker|aws|cloud|ci\/cd|git|devops|vercel/],
    ["WebRTC / Real-time", /webrtc|websocket|real[- ]?time/],
    ["Customer / Sales / Office", /customer|sales|support|office|microsoft 365|ticket|service|crm/]
  ];

  const matchedSkills = skillBank.filter(([, re]) => re.test(jd)).map(([name]) => name);
  const relevantProjects = [];
  if (/next|react|full[- ]?stack|ai|cv|job|saas/.test(jd)) relevantProjects.push("Roledost (roledost.app)");
  if (/next|react|supabase|exam|edtech|payment|full[- ]?stack/.test(jd)) relevantProjects.push("IQ Earners (iqearners.online)");
  if (/webrtc|websocket|video|real[- ]?time|chat/.test(jd)) relevantProjects.push("Helloooo (helloooo.site)");
  if (/health|hospital|bilingual|booking|web|customer/.test(jd)) relevantProjects.push("Sri Kamala Hospital (srikamalahospital.online)");
  if (/power\s*bi|dax|excel|kpi|sales|retail|analyst|analytics|reporting|sql/.test(jd)) relevantProjects.push("Retail Analytics Dashboard (Power BI)");
  if (/rag|nlp|bm25|tf-?idf|search|retrieval|python|llm|ai|machine learning|\bml\b/.test(jd)) relevantProjects.push("DocuMind AI (Pure Python RAG · NLP)");
  if (/python|machine learning|\bml\b|scikit|pandas|data science|model/.test(jd)) relevantProjects.push("Health-Risk Prediction (Python / ML)");
  if (!relevantProjects.length) relevantProjects.push("Roledost (roledost.app)", "IQ Earners (iqearners.online)");

  const needsFluentGerman = /fließend deutsch|fluent german|c1 german|deutsch c1|muttersprach|verhandlungssicher/i.test(jd);
  const baseScore = Math.min(95, Math.max(62, 58 + matchedSkills.length * 7 - (needsFluentGerman ? 10 : 0)));

  const note = needsFluentGerman
    ? (lang === "de"
      ? "Hinweis: Lokesh spricht fließend Englisch und lernt derzeit aktiv Deutsch (A1 → A2)."
      : "Honest note: Lokesh is fluent in English and currently learning German (A1 → A2), so English-working teams are the smoothest fit.")
    : (lang === "de"
      ? "Ansässig in Berlin — offen für Software-, Data-Science- und AI-Engineering-Rollen (vor Ort, hybrid oder remote)."
      : "Based in Berlin — open to Software Engineering, Data Science, and AI product roles (on-site, hybrid, or remote).");

  const summary = lang === "de"
    ? `Lokesh passt mit ${matchedSkills.length || 3} direkt passenden Kernkompetenzen sehr gut zu dieser Stelle und bringt echte Praxiserfahrung aus eigenen Live-Projekten mit.`
    : `Lokesh is a strong match for this role with ${matchedSkills.length || 3} directly aligned skills and hands-on experience shipping live products end-to-end.`;

  return {
    score: baseScore,
    summary,
    matchedSkills: matchedSkills.length ? matchedSkills.slice(0, 6) : ["Next.js / React", "Python & SQL", "Customer Communication"],
    relevantProjects: relevantProjects.slice(0, 3),
    honestNote: note,
    provider: "local-fallback"
  };
}

function localInboxTriage(msg) {
  const text = `${msg.name} ${msg.message}`.toLowerCase();
  let category = "General Inquiry";
  let priority = "Normal";
  if (/interview|role|position|hiring|recruiter|cv|resume|engineer|scientist/.test(text)) {
    category = "Recruiter / Job Opportunity";
    priority = "High";
  } else if (/project|freelance|website|build|quote|client/.test(text)) {
    category = "Project / Client Inquiry";
    priority = "High";
  }

  return {
    category,
    priority,
    summary: `${msg.name} reached out regarding: "${msg.message.slice(0, 110)}${msg.message.length > 110 ? "..." : ""}"`,
    draftReply: `Hi ${msg.name},\n\nThank you for reaching out! I'm based in Berlin and would be glad to discuss this opportunity further or jump on a quick call—feel free to let me know a time that works best for you.\n\nBest regards,\nLokesh Chamakuri`,
    provider: "local-fallback"
  };
}

/* ==================== HTTP HELPERS ==================== */
const MIME = {
  ".html": "text/html; charset=utf-8",
  ".css": "text/css; charset=utf-8",
  ".js": "application/javascript; charset=utf-8",
  ".json": "application/json; charset=utf-8",
  ".svg": "image/svg+xml",
  ".png": "image/png",
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".webp": "image/webp",
  ".ico": "image/x-icon"
};

function sendJson(res, status, data, extraHeaders = {}) {
  const body = JSON.stringify(data);
  res.writeHead(status, {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    ...extraHeaders
  });
  res.end(body);
}

function readBody(req, limitBytes = 128 * 1024) {
  return new Promise((resolve, reject) => {
    let size = 0;
    const chunks = [];
    req.on("data", (chunk) => {
      size += chunk.length;
      if (size > limitBytes) {
        reject(new Error("Payload too large"));
        req.destroy();
        return;
      }
      chunks.push(chunk);
    });
    req.on("end", () => {
      try {
        const raw = Buffer.concat(chunks).toString("utf8");
        resolve(raw ? JSON.parse(raw) : {});
      } catch {
        reject(new Error("Invalid JSON body"));
      }
    });
    req.on("error", reject);
  });
}

function serveStaticFile(res, filePath) {
  fs.readFile(filePath, (err, data) => {
    if (err) {
      res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
      res.end("Not found");
      return;
    }
    const ext = path.extname(filePath).toLowerCase();
    res.writeHead(200, {
      "Content-Type": MIME[ext] || "application/octet-stream",
      "X-Content-Type-Options": "nosniff"
    });
    res.end(data);
  });
}

/* ==================== MAIN REQUEST ROUTER ==================== */
const server = http.createServer(async (req, res) => {
  const urlObj = new URL(req.url || "/", `http://${req.headers.host || "127.0.0.1"}`);
  const pathname = urlObj.pathname;
  const method = req.method || "GET";
  const ip = req.socket.remoteAddress || "127.0.0.1";

  try {
    /* ---------- HEALTH CHECK (RENDER) ---------- */
    if (pathname === "/health" && method === "GET") {
      return sendJson(res, 200, { ok: true, status: "healthy" });
    }

    /* ---------- PUBLIC API ---------- */
    if (pathname === "/api/content" && method === "GET") {
      const content = readJson(CONTENT_FILE, {});
      const { nvidiaApiKey } = getSecrets();
      bumpAnalytics("pageViews");
      return sendJson(res, 200, {
        profile: content.profile || {},
        projects: content.projects || [],
        ai: {
          enabled: content.ai?.enabled !== false,
          model: content.ai?.model || "meta/llama-3.1-8b-instruct",
          nvidiaConfigured: Boolean(nvidiaApiKey)
        }
      });
    }

    if (pathname === "/api/ai/chat" && method === "POST") {
      if (!checkRateLimit(ip, 25)) {
        return sendJson(res, 429, { error: "Too many AI requests. Please wait a minute." });
      }
      const body = await readBody(req);
      const content = readJson(CONTENT_FILE, {});
      if (content.ai?.enabled === false) {
        return sendJson(res, 503, { error: "AI assistant is currently paused by admin." });
      }
      const userMsg = typeof body.message === "string" ? body.message.trim() : "";
      const history = Array.isArray(body.history) ? body.history : [];
      const lang = body.lang === "de" ? "de" : "en";
      const project = body.projectId
        ? (content.projects || []).find((pr) => pr.id === body.projectId) || null
        : null;
      if (!userMsg) return sendJson(res, 400, { error: "Message is required." });

      const messages = [...history, { role: "user", content: userMsg }];
      bumpAnalytics("aiChats");
      try {
        const result = await queryNvidia(messages, content, { lang, project });
        return sendJson(res, 200, result);
      } catch (err) {
        return sendJson(res, 200, {
          reply: localFallbackReply(userMsg, content, { lang, project }),
          provider: "local-fallback",
          warning: err.message
        });
      }
    }

    if (pathname === "/api/ai/fit-check" && method === "POST") {
      if (!checkRateLimit(`fit:${ip}`, 15)) {
        return sendJson(res, 429, { error: "Too many requests. Please wait a minute." });
      }
      const body = await readBody(req);
      const content = readJson(CONTENT_FILE, {});
      const jd = typeof body.jobDescription === "string" ? body.jobDescription.trim() : "";
      const lang = body.lang === "de" ? "de" : "en";
      if (jd.length < 15) {
        return sendJson(res, 400, { error: "Please paste a short job description (at least 15 characters)." });
      }
      bumpAnalytics("aiChats");
      const { nvidiaApiKey } = getSecrets();
      if (!nvidiaApiKey) {
        return sendJson(res, 200, localFitCheck(jd, content, lang));
      }

      const fitPrompt = `${buildContextPrompt(content, { lang })}
Evaluate how well Lokesh fits the recruiter's job description honestly.
Return STRICT JSON ONLY with keys:
{"score": number (50-98), "summary": string (2 natural sentences in ${lang === "de" ? "German" : "English"}), "matchedSkills": string[] (max 6), "relevantProjects": string[] (max 3), "honestNote": string (1 honest sentence about Berlin visa or German A1->A2 if relevant)}.`;

      try {
        const aiRes = await queryNvidia([{ role: "user", content: `Job Description:\n${jd.slice(0, 1800)}` }], content, {
          lang,
          customSystemPrompt: fitPrompt,
          temperature: 0.25,
          maxTokens: 320
        });
        const jsonMatch = aiRes.reply.match(/\{[\s\S]*\}/);
        const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
        if (!parsed || typeof parsed.score !== "number") throw new Error("Non-JSON response");
        return sendJson(res, 200, { ...parsed, provider: aiRes.provider, model: aiRes.model });
      } catch {
        return sendJson(res, 200, localFitCheck(jd, content, lang));
      }
    }

    if (pathname === "/api/contact" && method === "POST") {
      if (!checkRateLimit(`contact:${ip}`, 10)) {
        return sendJson(res, 429, { error: "Too many messages. Please try again later." });
      }
      const body = await readBody(req);
      const name = String(body.name || "").trim().slice(0, 120);
      const email = String(body.email || "").trim().slice(0, 160);
      const message = String(body.message || "").trim().slice(0, 2000);
      if (!name || !email || !message) {
        return sendJson(res, 400, { error: "Name, email, and message are required." });
      }
      const list = readJson(MESSAGES_FILE, []);
      const entry = {
        id: crypto.randomUUID(),
        name,
        email,
        message,
        read: false,
        createdAt: new Date().toISOString()
      };
      list.unshift(entry);
      writeJson(MESSAGES_FILE, list.slice(0, 200));
      bumpAnalytics("contactMessages");
      return sendJson(res, 201, { ok: true, id: entry.id });
    }

    /* ---------- ADMIN AUTH API ---------- */
    if (pathname === "/api/admin/session" && method === "GET") {
      return sendJson(res, 200, { authenticated: verifySession(req) });
    }

    if (pathname === "/api/admin/login" && method === "POST") {
      if (!checkRateLimit(`login:${ip}`, 12)) {
        return sendJson(res, 429, { error: "Too many login attempts. Wait a minute." });
      }
      const body = await readBody(req);
      const { adminPassword, sessionSecret } = getSecrets();
      if (!adminPassword) return sendJson(res, 503, { error: "Admin is not configured. Set ADMIN_PASSWORD on the server." });
      if (!safeEqual(body.password || "", adminPassword)) {
        return sendJson(res, 401, { error: "Invalid admin password." });
      }
      const token = signSession(sessionSecret);
      const isHttps = req.headers["x-forwarded-proto"] === "https" || Boolean(process.env.RENDER);
      return sendJson(
        res,
        200,
        { ok: true },
        {
          "Set-Cookie": `${COOKIE_NAME}=${encodeURIComponent(token)}; HttpOnly; SameSite=Lax; Path=/; Max-Age=${Math.floor(SESSION_TTL_MS / 1000)}${isHttps ? "; Secure" : ""}`
        }
      );
    }

    if (pathname === "/api/admin/logout" && method === "POST") {
      return sendJson(
        res,
        200,
        { ok: true },
        { "Set-Cookie": `${COOKIE_NAME}=; HttpOnly; SameSite=Lax; Path=/; Max-Age=0` }
      );
    }

    /* ---------- PROTECTED ADMIN API ---------- */
    if (pathname.startsWith("/api/admin/")) {
      if (!verifySession(req)) {
        return sendJson(res, 401, { error: "Unauthorized. Please sign in." });
      }

      if (pathname === "/api/admin/dashboard" && method === "GET") {
        const content = readJson(CONTENT_FILE, {});
        const messages = readJson(MESSAGES_FILE, []);
        const analytics = readJson(ANALYTICS_FILE, { pageViews: 0, aiChats: 0, contactMessages: 0, lastVisitAt: null });
        const secrets = getSecrets();
        return sendJson(res, 200, {
          content,
          messages,
          analytics,
          nvidia: {
            configured: Boolean(secrets.nvidiaApiKey),
            maskedKey: maskKey(secrets.nvidiaApiKey),
            baseUrl: secrets.nvidiaBaseUrl
          }
        });
      }

      if (pathname === "/api/admin/content" && method === "PUT") {
        const body = await readBody(req, 512 * 1024);
        const current = readJson(CONTENT_FILE, {});
        const next = {
          profile: body.profile ? { ...current.profile, ...body.profile } : current.profile,
          ai: body.ai ? { ...current.ai, ...body.ai } : current.ai,
          projects: Array.isArray(body.projects) ? body.projects : current.projects
        };
        writeJson(CONTENT_FILE, next);
        return sendJson(res, 200, { ok: true, content: next });
      }

      if (pathname === "/api/admin/secrets" && method === "PUT") {
        const body = await readBody(req);
        const saved = readJson(SECRETS_FILE, {});
        if (typeof body.nvidiaApiKey === "string") {
          const trimmed = body.nvidiaApiKey.trim();
          if (trimmed === "__CLEAR__") delete saved.nvidiaApiKey;
          else if (trimmed) saved.nvidiaApiKey = trimmed;
        }
        if (typeof body.nvidiaBaseUrl === "string" && body.nvidiaBaseUrl.trim()) {
          saved.nvidiaBaseUrl = body.nvidiaBaseUrl.trim();
        }
        if (typeof body.newAdminPassword === "string" && body.newAdminPassword.trim().length >= 6) {
          saved.adminPassword = body.newAdminPassword.trim();
        }
        writeJson(SECRETS_FILE, saved);
        const updated = getSecrets();
        return sendJson(res, 200, {
          ok: true,
          nvidia: {
            configured: Boolean(updated.nvidiaApiKey),
            maskedKey: maskKey(updated.nvidiaApiKey),
            baseUrl: updated.nvidiaBaseUrl
          }
        });
      }

      if (pathname === "/api/admin/test-nvidia" && method === "POST") {
        const content = readJson(CONTENT_FILE, {});
        const { nvidiaApiKey } = getSecrets();
        if (!nvidiaApiKey) {
          return sendJson(res, 400, { ok: false, error: "No NVIDIA API key saved yet. Paste your nvapi-... key first." });
        }
        try {
          const resAi = await queryNvidia(
            [{ role: "user", content: "Reply with exactly: NVIDIA NIM connection is live and ready." }],
            content
          );
          return sendJson(res, 200, { ok: true, model: resAi.model, reply: resAi.reply });
        } catch (err) {
          return sendJson(res, 502, { ok: false, error: err.message });
        }
      }

      const triageMatch = pathname.match(/^\/api\/admin\/messages\/([^/]+)\/ai-triage$/);
      if (triageMatch && method === "POST") {
        const id = decodeURIComponent(triageMatch[1]);
        const list = readJson(MESSAGES_FILE, []);
        const item = list.find((m) => m.id === id);
        if (!item) return sendJson(res, 404, { error: "Message not found." });
        const content = readJson(CONTENT_FILE, {});
        const { nvidiaApiKey } = getSecrets();
        if (!nvidiaApiKey) {
          return sendJson(res, 200, localInboxTriage(item));
        }

        const triagePrompt = `${buildContextPrompt(content)}
You are helping Lokesh triage an incoming portfolio contact message.
Return STRICT JSON ONLY:
{"category": string (e.g. "Recruiter / Data Role", "Client Inquiry"), "priority": "High" | "Normal" | "Low", "summary": string (1 short sentence), "draftReply": string (polite, natural 3-sentence email reply from Lokesh, no phone number)}.`;

        try {
          const aiRes = await queryNvidia(
            [{ role: "user", content: `From: ${item.name} (${item.email})\nMessage: ${item.message}` }],
            content,
            { customSystemPrompt: triagePrompt, temperature: 0.35, maxTokens: 320 }
          );
          const jsonMatch = aiRes.reply.match(/\{[\s\S]*\}/);
          const parsed = jsonMatch ? JSON.parse(jsonMatch[0]) : null;
          if (!parsed || !parsed.draftReply) throw new Error("Invalid JSON");
          return sendJson(res, 200, { ...parsed, provider: aiRes.provider, model: aiRes.model });
        } catch {
          return sendJson(res, 200, localInboxTriage(item));
        }
      }

      const msgMatch = pathname.match(/^\/api\/admin\/messages\/([^/]+)$/);
      if (msgMatch) {
        const id = decodeURIComponent(msgMatch[1]);
        const list = readJson(MESSAGES_FILE, []);
        if (method === "PATCH") {
          const body = await readBody(req);
          const item = list.find((m) => m.id === id);
          if (!item) return sendJson(res, 404, { error: "Message not found." });
          item.read = Boolean(body.read);
          writeJson(MESSAGES_FILE, list);
          return sendJson(res, 200, { ok: true, item });
        }
        if (method === "DELETE") {
          const next = list.filter((m) => m.id !== id);
          writeJson(MESSAGES_FILE, next);
          return sendJson(res, 200, { ok: true });
        }
      }

      return sendJson(res, 404, { error: "Admin route not found." });
    }

    /* ---------- STATIC ROUTES (STRICTLY ALLOWLISTED) ---------- */
    if (pathname === "/" || pathname === "/index.html") {
      return serveStaticFile(res, path.join(__dirname, "index.html"));
    }
    if (pathname === "/admin" || pathname === "/admin/" || pathname === "/admin.html") {
      return serveStaticFile(res, path.join(__dirname, "admin.html"));
    }
    if (pathname === "/styles.css" || pathname === "/app.js" || pathname === "/admin.css" || pathname === "/admin.js") {
      return serveStaticFile(res, path.join(__dirname, pathname.slice(1)));
    }
    if (pathname.startsWith("/assets/")) {
      const safeName = path.basename(pathname);
      return serveStaticFile(res, path.join(__dirname, "assets", safeName));
    }

    res.writeHead(404, { "Content-Type": "text/plain; charset=utf-8" });
    res.end("Not found");
  } catch (err) {
    return sendJson(res, 500, { error: err?.message || "Internal server error" });
  }
});

server.listen(PORT, HOST, () => {
  console.log(`Portfolio + NVIDIA AI + Admin Server running at http://${HOST}:${PORT}`);
  console.log(`Admin Dashboard: http://${HOST}:${PORT}/admin`);
});
