/* ==========================================================================
   BERLIN TELEMETRY // KINETIC ATELIER — Interactive Motion & Visual Engine
   ========================================================================== */

(() => {
  "use strict";

  const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const isTouchDevice = window.matchMedia("(hover: none), (pointer: coarse)").matches;
  let currentLang = "en";
  let activeModalProjectId = null;

  /* ==================== PROJECT DEEP-DIVE DATA ==================== */
  const PROJECTS = {
    "roledost": {
      index: "PRJ // 01 · LIVE PLATFORM · WISENTRY",
      title: "Roledost — AI + Human Tailored Job Applications",
      subtitle: "Resume-first career engine sending 10–30 honestly tailored applications per day to verified openings with ghost-job filtering, visa & language checks, and interview prep.",
      url: "https://roledost.app",
      image: "./assets/roledost.png",
      diagram: ["PDF/DOCX CV Parse", "Ghost-Job & Visa Filter", "AI Resume Tailoring", "Specialist Review", "Interview Prep"],
      highlights: [
        "Honest resume-first tailoring: parses PDF/DOCX CVs into a confirmed profile and tailors applications strictly from verified facts without inventing experience.",
        "Ghost-job risk filter scores listings for age, repost patterns, missing contact/salary signals, and hides matches below 60%.",
        "Human-in-the-loop workflow combining AI drafting with dedicated specialists, unknown-question routing, optional Approval Mode, and multi-currency subscription tiers."
      ],
      tags: ["Next.js", "TypeScript", "AI CV Tailoring", "Ghost-Job Filter", "Visa Check", "Multi-Currency"],
      meta: "URL: roledost.app\nPRODUCT: WiseNtry Beta\nPLANS: Starter (10/day) · Pro (20/day) · Premium (30/day)"
    },
    "iq-earners": {
      index: "PRJ // 02 · LIVE PLATFORM · WISENTRY ACADEMY",
      title: "IQ Earners — Competitive Exam & Merit Platform",
      subtitle: "Structured coursework (60 courses, 796 lessons) and audited merit competitions for UPSC, SSC, Banking, Railways, and State Exams.",
      url: "https://iqearners.online",
      image: "./assets/iqearners.png",
      diagram: ["60 Courses & 796 Lessons", "6-Axis AI Skill Radar", "Offline PWA & Proctored Mocks", "Audited Leaderboards", "QR Merit Certificates"],
      highlights: [
        "Delivers 60 structured courses and 796 lessons alongside daily timed 10-question quizzes, live tournaments, and transparent score-then-time leaderboards.",
        "Features a real-time 6-axis AI competency radar, multilingual study companion (English, Telugu, Hindi), and AI + human faculty doubt resolution.",
        "Built zero-network offline PWA practice packs (+2 / -0.5 scoring), proctored mock hall with digital scratchpad, Cloudflare Turnstile fairness checks, and public QR certificate verification."
      ],
      tags: ["Next.js", "TypeScript", "Supabase", "PWA Offline", "Proctoring", "Payments"],
      meta: "URL: iqearners.online\nSCALE: 60 Courses · 796 Lessons\nLANGUAGES: English · Telugu · Hindi"
    },
    "helloooo": {
      index: "PRJ // 03 · LIVE PLATFORM · REAL-TIME WEBRTC",
      title: "Helloooo — Anonymous Video Chat & Live Voice Rooms",
      subtitle: "Interest-based anonymous 1-on-1 WebRTC video chat, group video rooms, and live voice channels with zero-signup onboarding and AI-assisted safety.",
      url: "https://helloooo.site",
      image: "./assets/helloooo.png",
      diagram: ["Interest Matchmaking", "Cloudflare Turnstile Gate", "WebSocket Signalling", "WebRTC P2P Video/Voice", "AI Safety Moderation"],
      highlights: [
        "Engineered real-time 1-on-1 WebRTC video chat, multi-user group video rooms, and live voice channels with low-latency WebSocket signalling.",
        "Implemented interest-based matching, zero-signup instant entry, and a creator program for community hosts.",
        "Integrated 18+ age verification, Cloudflare Turnstile anti-bot protection, and AI-assisted safety moderation."
      ],
      tags: ["Next.js", "TypeScript", "WebRTC", "WebSocket", "Cloudflare Turnstile", "AI Safety"],
      meta: "URL: helloooo.site\nMODES: 1-on-1 Video · Group Rooms · Voice Channels\nROLE: Founder & Real-Time Architect"
    },
    "srikamala": {
      index: "PRJ // 04 · LIVE PLATFORM · DIGITAL HEALTHCARE",
      title: "Sri Kamala Hospital — Bilingual AI Clinical Hub",
      subtitle: "Integrated Telugu + English hospital web portal for Suryapet combining online OP token booking, Smart Diagnostics, Smart Pharmacy, and an AI Health Desk.",
      url: "https://srikamalahospital.online",
      image: "./assets/srikamalahospital.png",
      diagram: ["Bilingual Portal (TE/EN)", "Online OP Token Booking", "Smart Diagnostics (100+ Tests)", "Smart Pharmacy (Rx)", "AI Health Desk"],
      highlights: [
        "Built online General Medicine & Thursday Cardiology OP booking with instant digital token receipts to reduce hospital reception wait times.",
        "Created Smart Diagnostics showcasing 100+ lab & blood tests with transparent live pricing and phone-based lab report status tracking.",
        "Added an in-hospital Smart Pharmacy (cart + Rx verification), My Care patient records, and a bilingual AI Health Desk for symptom checks and lab report reading."
      ],
      tags: ["Next.js", "Bilingual (Telugu/English)", "AI Health Desk", "OP Booking", "Diagnostics", "Pharmacy"],
      meta: "URL: srikamalahospital.online\nLOCATION: Suryapet, Telangana\nVERSION: Clinically Verified Hub v4.0"
    },
    "retail-bi": {
      index: "PRJ // 05 · DATA ANALYTICS",
      title: "Retail Analytics Dashboard",
      subtitle: "Interactive executive BI dashboard unifying sales, inventory, and customer datasets to surface actionable KPIs and trend forecasts.",
      diagram: ["Raw Retail CSV/Excel", "Data Cleaning & Model", "DAX KPI Measures", "Power BI Visual Layer"],
      highlights: [
        "Consolidated multi-table sales, stock inventory, and customer cohort data into a clean star schema.",
        "Authored custom DAX measures for revenue velocity, margin tracking, and regional KPI comparisons.",
        "Designed drill-down executive views enabling rapid identification of high-performing SKUs and stock bottlenecks."
      ],
      tags: ["Power BI", "DAX", "Excel", "Data Modeling", "KPI Reporting"],
      meta: "DOMAIN: Business Intelligence\nFOCUS: Sales · Inventory · Customer KPIs"
    },
    "health-ml": {
      index: "PRJ // 06 · MACHINE LEARNING",
      title: "Health-Risk Prediction Model",
      subtitle: "Supervised machine learning pipeline predicting patient health risk from clinical features with rigorous preprocessing and evaluation.",
      diagram: ["Patient Dataset", "Cleaning & Imputation", "Feature Engineering", "scikit-learn Classifier", "Evaluation Metrics"],
      highlights: [
        "Cleaned noisy clinical records, handled missing values, and engineered normalized predictive features in pandas.",
        "Trained and compared supervised classification models in scikit-learn with cross-validation.",
        "Evaluated model precision, recall, and risk stratification to ensure balanced clinical interpretability."
      ],
      tags: ["Python", "pandas", "NumPy", "scikit-learn", "Classification"],
      meta: "DOMAIN: Applied Machine Learning\nFOCUS: Data Cleaning · Feature Work · Evaluation"
    },
    "documind-ai": {
      index: "PRJ // 07 · RAG · NLP · OPEN SOURCE",
      title: "DocuMind AI — Offline Bilingual EN/DE RAG Assistant",
      subtitle: "Answers Berlin questions strictly from trusted documents using hybrid BM25 + TF-IDF retrieval, inline citations, confidence scoring, and abstention instead of hallucination — built in pure Python stdlib with zero API keys.",
      url: "https://github.com/chamakurilokesh866/documind-ai",
      image: "./assets/documind-ai.svg",
      diagram: ["Ingest (11 Sources · 168 Chunks)", "Hybrid BM25 + TF-IDF (RRF)", "Bilingual EN/DE & Fuzzy Match", "Grounded Citations & Confidence", "Abstention Guard"],
      highlights: [
        "Ingests Markdown, text, CSV, JSON, and JSONL datasets (11 sources, 168 chunks in the demo corpus) with pure Python standard library — zero external dependencies, zero API keys, runs completely offline.",
        "Hybrid retrieval fuses BM25 + TF-IDF cosine similarity via Reciprocal Rank Fusion (RRF) with heading/phrase boosts, EN/DE umlaut folding, bilingual synonym expansion, and fuzzy typo matching.",
        "Delivers extractive grounded answers with inline citations and confidence-based abstention, plus optional OpenAI-compatible LLM generation, Web UI + JSON API, CLI, retrieved-chunk debug view, Docker, and GitHub Actions CI.",
        "Verified with 45 automated tests passing; measured 1.000 Recall@1, Recall@3, MRR, and abstention accuracy on a 34-question EN/DE demo evaluation set (reported honestly as a small demo-set benchmark)."
      ],
      tags: ["Python", "RAG", "BM25", "TF-IDF", "RRF", "NLP", "REST API", "Docker", "GitHub Actions"],
      meta: "REPO: github.com/chamakurilokesh866/documind-ai\nTESTS: 45 Passing · CI Green\nMODE: Pure Python · 100% Offline · EN/DE"
    }
  };

  /* ==================== HELPERS ==================== */
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  let toastTimer = null;
  function showToast(msg) {
    const toast = $("#toast");
    if (!toast) return;
    toast.textContent = msg;
    toast.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.remove("show"), 2400);
  }

  function copyToClipboard(text) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(
        () => showToast(`COPIED // ${text}`),
        () => fallbackCopy(text)
      );
    } else {
      fallbackCopy(text);
    }
  }

  function fallbackCopy(text) {
    const ta = document.createElement("textarea");
    ta.value = text;
    ta.style.position = "fixed";
    ta.style.opacity = "0";
    document.body.appendChild(ta);
    ta.select();
    document.execCommand("copy");
    document.body.removeChild(ta);
    showToast(`COPIED // ${text}`);
  }

  function getThemeColors() {
    const isPaper = document.documentElement.getAttribute("data-theme") === "paper";
    return isPaper
      ? { accent: "#4f46e5", accentRgb: "79, 70, 229", cobalt: "#0891b2", cobaltRgb: "8, 145, 178", rose: "#db2777", roseRgb: "219, 39, 119", fg: "#0b0f1d", muted: "#475069" }
      : { accent: "#22d3ee", accentRgb: "34, 211, 238", cobalt: "#818cf8", cobaltRgb: "129, 140, 248", rose: "#f472b6", roseRgb: "244, 114, 182", fg: "#f6f7fb", muted: "#a4adc4" };
  }

  /* ==================== 1. CINEMATIC PRELOADER ==================== */
  function initPreloader() {
    const preloader = $("#preloader");
    const bar = $("#preloaderBar");
    const pct = $("#preloaderPct");
    if (!preloader || prefersReducedMotion) {
      if (preloader) preloader.remove();
      document.body.classList.add("loaded");
      triggerInitialReveals();
      return;
    }

    let progress = 0;
    const step = () => {
      progress += Math.min(100 - progress, 12 + Math.random() * 18);
      const rounded = Math.min(100, Math.round(progress));
      if (bar) bar.style.width = `${rounded}%`;
      if (pct) pct.textContent = `${String(rounded).padStart(2, "0")}%`;

      if (rounded < 100) {
        requestAnimationFrame(() => setTimeout(step, 42));
      } else {
        setTimeout(() => {
          preloader.classList.add("done");
          document.body.classList.add("loaded");
          triggerInitialReveals();
          setTimeout(() => preloader.remove(), 900);
        }, 160);
      }
    };
    requestAnimationFrame(step);
  }

  /* ==================== 2. LIVE BERLIN CLOCK ==================== */
  function initBerlinClock() {
    const el = $("#berlinClock");
    const yearEl = $("#footerYear");
    if (yearEl) yearEl.textContent = String(new Date().getFullYear());
    if (!el) return;

    const update = () => {
      try {
        const now = new Date();
        const formatted = new Intl.DateTimeFormat("de-DE", {
          timeZone: "Europe/Berlin",
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
          hour12: false
        }).format(now);
        el.textContent = `${formatted} BERLIN`;
      } catch {
        el.textContent = "BERLIN CET";
      }
    };
    update();
    setInterval(update, 1000);
  }

  /* ==================== 3. THEME TOGGLE ==================== */
  function toggleTheme() {
    const html = document.documentElement;
    const next = html.getAttribute("data-theme") === "paper" ? "obsidian" : "paper";
    html.setAttribute("data-theme", next);
    try { localStorage.setItem("lc_portfolio_theme", next); } catch {}
    showToast(next === "paper" ? "MODE // ATELIER PAPER" : "MODE // OBSIDIAN KINETIC");
  }

  function initTheme() {
    try {
      const saved = localStorage.getItem("lc_portfolio_theme");
      if (saved === "paper" || saved === "obsidian") {
        document.documentElement.setAttribute("data-theme", saved);
      }
    } catch {}
    const btn = $("#themeToggle");
    if (btn) btn.addEventListener("click", toggleTheme);
  }

  /* ==================== 4. CUSTOM MAGNETIC CURSOR ==================== */
  function initCursor() {
    if (isTouchDevice || prefersReducedMotion) return;
    const dot = $("#cursorDot");
    const ring = $("#cursorRing");
    const label = $("#cursorLabel");
    if (!dot || !ring) return;

    let mouseX = -100, mouseY = -100;
    let ringX = -100, ringY = -100;
    let visible = false;

    window.addEventListener("mousemove", (e) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      if (!visible) {
        visible = true;
        document.body.classList.add("custom-cursor-active");
      }
      dot.style.transform = `translate3d(${mouseX}px, ${mouseY}px, 0)`;

      const target = e.target.closest("[data-cursor]");
      if (target) {
        const text = target.getAttribute("data-cursor");
        if (text) {
          label.textContent = text;
          ring.classList.add("has-label");
        }
      } else {
        ring.classList.remove("has-label");
      }
    });

    document.addEventListener("mouseleave", () => {
      visible = false;
      document.body.classList.remove("custom-cursor-active");
    });

    const animateRing = () => {
      ringX += (mouseX - ringX) * 0.16;
      ringY += (mouseY - ringY) * 0.16;
      ring.style.transform = `translate3d(${ringX}px, ${ringY}px, 0)`;
      requestAnimationFrame(animateRing);
    };
    requestAnimationFrame(animateRing);
  }

  /* ==================== 5. MAGNETIC PULL & 3D TILT CARDS ==================== */
  function initMagneticAndTilt() {
    if (isTouchDevice || prefersReducedMotion) return;

    $$(".magnetic").forEach((el) => {
      el.addEventListener("mousemove", (e) => {
        const rect = el.getBoundingClientRect();
        const dx = (e.clientX - (rect.left + rect.width / 2)) * 0.22;
        const dy = (e.clientY - (rect.top + rect.height / 2)) * 0.22;
        el.style.transform = `translate3d(${dx}px, ${dy}px, 0)`;
      });
      el.addEventListener("mouseleave", () => {
        el.style.transform = "";
      });
    });

    $$(".tilt-card").forEach((card) => {
      card.addEventListener("mousemove", (e) => {
        const rect = card.getBoundingClientRect();
        const px = (e.clientX - rect.left) / rect.width;
        const py = (e.clientY - rect.top) / rect.height;
        const rx = (0.5 - py) * 7;
        const ry = (px - 0.5) * 7;
        card.style.setProperty("--mx", `${px * 100}%`);
        card.style.setProperty("--my", `${py * 100}%`);
        card.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-3px)`;
      });
      card.addEventListener("mouseleave", () => {
        card.style.transform = "";
      });
    });
  }

  /* ==================== 6. HERO 3D NEURAL-MESH CANVAS ==================== */
  function initHeroCanvas() {
    const canvas = $("#heroCanvas");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    let width = 0, height = 0, dpr = 1;
    let pointer = { x: 0, y: 0, active: false };

    const NODE_COUNT = isTouchDevice ? 28 : 44;
    const nodes = [];
    const pulses = [];
    let isHeroVisible = true;
    let lastFrameTime = 0;

    const heroSection = $("#hero");
    if (heroSection && "IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => { isHeroVisible = entries[0]?.isIntersecting ?? true; },
        { threshold: 0.02 }
      ).observe(heroSection);
    }

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      width = canvas.clientWidth;
      height = canvas.clientHeight;
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function seedNodes() {
      nodes.length = 0;
      for (let i = 0; i < NODE_COUNT; i++) {
        // Distribute on a 3D ellipsoid shell + interior field
        const theta = Math.random() * Math.PI * 2;
        const phi = Math.acos(2 * Math.random() - 1);
        const r = 180 + Math.random() * 260;
        nodes.push({
          x: r * Math.sin(phi) * Math.cos(theta),
          y: r * Math.sin(phi) * Math.sin(theta) * 0.68,
          z: r * Math.cos(phi),
          vx: (Math.random() - 0.5) * 0.25,
          vy: (Math.random() - 0.5) * 0.25,
          size: 1.4 + Math.random() * 2.1,
          accent: i % 5 === 0
        });
      }
    }

    resize();
    seedNodes();
    window.addEventListener("resize", resize);

    window.addEventListener("mousemove", (e) => {
      const rect = canvas.getBoundingClientRect();
      pointer.x = (e.clientX - rect.left) / (rect.width || 1) - 0.5;
      pointer.y = (e.clientY - rect.top) / (rect.height || 1) - 0.5;
      pointer.active = true;
    });

    let rotY = 0, rotX = 0;
    let targetRotX = 0, targetRotY = 0;

    function frame(t) {
      requestAnimationFrame(frame);
      if (!isHeroVisible || document.hidden) return;
      if (t - lastFrameTime < 30) return; // Smooth ~33fps cap saves 50%+ GPU/CPU
      lastFrameTime = t;

      ctx.clearRect(0, 0, width, height);
      const colors = getThemeColors();
      const cx = width * 0.64;
      const cy = height * 0.46;
      const fov = 520;

      if (!prefersReducedMotion) {
        targetRotY += 0.0022;
        const mouseBiasX = pointer.active ? pointer.y * 0.55 : Math.sin(t * 0.0003) * 0.12;
        const mouseBiasY = pointer.active ? pointer.x * 0.65 : 0;
        rotX += (mouseBiasX - rotX) * 0.04;
        rotY += (targetRotY + mouseBiasY - rotY) * 0.04;
      }

      const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
      const cosX = Math.cos(rotX), sinX = Math.sin(rotX);

      // Project 3D -> 2D
      const projected = nodes.map((n) => {
        const x1 = n.x * cosY - n.z * sinY;
        const z1 = n.z * cosY + n.x * sinY;
        const y2 = n.y * cosX - z1 * sinX;
        const z2 = z1 * cosX + n.y * sinX;
        const scale = fov / (fov + z2 + 320);
        return {
          sx: cx + x1 * scale,
          sy: cy + y2 * scale,
          scale,
          z: z2,
          size: n.size * scale,
          accent: n.accent
        };
      });

      // Draw architectural grid rings in background
      ctx.save();
      ctx.strokeStyle = `rgba(${colors.cobaltRgb}, 0.07)`;
      ctx.lineWidth = 1;
      for (let r = 120; r <= 360; r += 120) {
        ctx.beginPath();
        ctx.ellipse(cx, cy, r * 1.25, r * 0.52, Math.sin(t * 0.00025) * 0.14, 0, Math.PI * 2);
        ctx.stroke();
      }
      ctx.restore();

      // Connect nearby projected nodes (fast squared distance)
      const maxDistSq = 120 * 120;
      for (let i = 0; i < projected.length; i++) {
        const a = projected[i];
        for (let j = i + 1; j < projected.length; j++) {
          const b = projected[j];
          const dx = a.sx - b.sx;
          const dy = a.sy - b.sy;
          const distSq = dx * dx + dy * dy;
          if (distSq < maxDistSq) {
            const alpha = (1 - Math.sqrt(distSq) / 120) * 0.24 * Math.min(a.scale, b.scale);
            ctx.strokeStyle = a.accent || b.accent
              ? `rgba(${colors.accentRgb}, ${alpha * 1.35})`
              : `rgba(${colors.cobaltRgb}, ${alpha})`;
            ctx.lineWidth = 0.9;
            ctx.beginPath();
            ctx.moveTo(a.sx, a.sy);
            ctx.lineTo(b.sx, b.sy);
            ctx.stroke();

            if (!prefersReducedMotion && pulses.length < 10 && Math.random() < 0.0008) {
              pulses.push({ i, j, p: 0, speed: 0.018 + Math.random() * 0.02 });
            }
          }
        }
      }

      // Render travelling data pulses
      for (let k = pulses.length - 1; k >= 0; k--) {
        const pulse = pulses[k];
        pulse.p += pulse.speed;
        if (pulse.p >= 1) {
          pulses.splice(k, 1);
          continue;
        }
        const a = projected[pulse.i];
        const b = projected[pulse.j];
        const px = a.sx + (b.sx - a.sx) * pulse.p;
        const py = a.sy + (b.sy - a.sy) * pulse.p;
        ctx.fillStyle = colors.accent;
        ctx.beginPath();
        ctx.arc(px, py, 2.3, 0, Math.PI * 2);
        ctx.fill();
      }

      // Render nodes sorted by depth
      projected.sort((a, b) => b.z - a.z);
      for (const p of projected) {
        const alpha = Math.max(0.18, Math.min(0.95, p.scale * 0.95));
        ctx.fillStyle = p.accent
          ? `rgba(${colors.accentRgb}, ${alpha})`
          : `rgba(${colors.cobaltRgb}, ${alpha * 0.85})`;
        ctx.beginPath();
        ctx.arc(p.sx, p.sy, Math.max(1.1, p.size), 0, Math.PI * 2);
        ctx.fill();
      }
    }

    requestAnimationFrame(frame);
  }

  /* ==================== 7. LIVE PROJECT VISUALIZER CANVASES ==================== */
  function initProjectCanvases() {
    const canvases = $$(".project-canvas");
    if (!canvases.length) return;

    const states = canvases.map((canvas) => {
      const ctx = canvas.getContext("2d");
      const type = canvas.dataset.viz;
      return { canvas, ctx, type, w: 0, h: 0 };
    });

    function resizeAll() {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      states.forEach((s) => {
        s.w = s.canvas.clientWidth || 320;
        s.h = s.canvas.clientHeight || 200;
        s.canvas.width = Math.floor(s.w * dpr);
        s.canvas.height = Math.floor(s.h * dpr);
        s.ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      });
    }
    resizeAll();
    window.addEventListener("resize", resizeAll);

    function drawWebRTC(ctx, w, h, t) {
      const peers = [
        { x: w * 0.22, y: h * 0.52 },
        { x: w * 0.5, y: h * 0.32 },
        { x: w * 0.78, y: h * 0.54 },
        { x: w * 0.5, y: h * 0.76 }
      ];
      // Mesh links
      ctx.strokeStyle = "rgba(77, 155, 255, 0.3)";
      ctx.lineWidth = 1.2;
      for (let i = 0; i < peers.length; i++) {
        for (let j = i + 1; j < peers.length; j++) {
          ctx.beginPath();
          ctx.moveTo(peers[i].x, peers[i].y);
          ctx.lineTo(peers[j].x, peers[j].y);
          ctx.stroke();

          // Travelling WebRTC packet
          const prog = ((t * 0.0006 + i * 0.27 + j * 0.19) % 1);
          const px = peers[i].x + (peers[j].x - peers[i].x) * prog;
          const py = peers[i].y + (peers[j].y - peers[i].y) * prog;
          ctx.fillStyle = "#c8ff2e";
          ctx.beginPath();
          ctx.arc(px, py, 2.5, 0, Math.PI * 2);
          ctx.fill();
        }
      }
      // Peer nodes with presence rings
      peers.forEach((p, idx) => {
        const pulse = (t * 0.001 + idx * 0.4) % 1;
        ctx.strokeStyle = `rgba(200, 255, 46, ${(1 - pulse) * 0.55})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, 8 + pulse * 18, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = idx === 1 ? "#c8ff2e" : "#4d9bff";
        ctx.beginPath();
        ctx.arc(p.x, p.y, 5.5, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    function drawAiExam(ctx, w, h, t) {
      // Neural score telemetry waves
      for (let layer = 0; layer < 3; layer++) {
        ctx.beginPath();
        for (let x = 0; x <= w; x += 6) {
          const y = h * 0.56
            + Math.sin(x * 0.025 + t * 0.002 + layer * 1.4) * (18 + layer * 7)
            + Math.cos(x * 0.012 - t * 0.0014) * 9;
          if (x === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = layer === 0 ? "#c8ff2e" : layer === 1 ? "rgba(77,155,255,0.65)" : "rgba(167,139,250,0.45)";
        ctx.lineWidth = layer === 0 ? 2 : 1.2;
        ctx.stroke();
      }
      // Floating AI token nodes
      for (let i = 0; i < 6; i++) {
        const x = w * (0.14 + i * 0.145);
        const y = h * 0.56 + Math.sin(x * 0.025 + t * 0.002) * 18 + Math.cos(x * 0.012 - t * 0.0014) * 9;
        ctx.fillStyle = "#c8ff2e";
        ctx.beginPath();
        ctx.arc(x, y, 3.2, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawBiKpi(ctx, w, h, t) {
      const bars = 9;
      const gap = 10;
      const padX = 28;
      const barW = (w - padX * 2 - gap * (bars - 1)) / bars;
      const base = h - 24;
      const pts = [];

      for (let i = 0; i < bars; i++) {
        const val = 0.28 + 0.52 * (0.5 + 0.5 * Math.sin(t * 0.0014 + i * 0.75));
        const bh = val * (h - 78);
        const x = padX + i * (barW + gap);
        const y = base - bh;
        pts.push({ x: x + barW / 2, y: y - 8 });

        const grad = ctx.createLinearGradient(0, y, 0, base);
        grad.addColorStop(0, i % 3 === 0 ? "rgba(200,255,46,0.85)" : "rgba(77,155,255,0.8)");
        grad.addColorStop(1, "rgba(77,155,255,0.08)");
        ctx.fillStyle = grad;
        ctx.fillRect(x, y, barW, bh);
      }

      // KPI trend spline
      ctx.beginPath();
      pts.forEach((p, idx) => idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y));
      ctx.strokeStyle = "#c8ff2e";
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }

    function drawMlCluster(ctx, w, h, t) {
      // Decision boundary hyperplane
      const shift = Math.sin(t * 0.001) * 16;
      ctx.strokeStyle = "rgba(200, 255, 46, 0.7)";
      ctx.setLineDash([5, 5]);
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.moveTo(w * 0.14, h * 0.85 + shift * 0.4);
      ctx.lineTo(w * 0.86, h * 0.22 - shift * 0.4);
      ctx.stroke();
      ctx.setLineDash([]);

      // Two separable risk clusters
      for (let i = 0; i < 16; i++) {
        const ang = i * 1.9 + t * 0.0005;
        const r = 12 + (i % 5) * 9;
        const lowX = w * 0.32 + Math.cos(ang) * r;
        const lowY = h * 0.44 + Math.sin(ang) * r * 0.7;
        ctx.fillStyle = "rgba(77, 155, 255, 0.85)";
        ctx.beginPath();
        ctx.arc(lowX, lowY, 3, 0, Math.PI * 2);
        ctx.fill();

        const highX = w * 0.68 + Math.cos(-ang) * r;
        const highY = h * 0.64 + Math.sin(-ang) * r * 0.7;
        ctx.fillStyle = "rgba(200, 255, 46, 0.9)";
        ctx.beginPath();
        ctx.arc(highX, highY, 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }

    function drawProctorRadar(ctx, w, h, t) {
      const cx = w * 0.5;
      const cy = h * 0.56;
      const maxR = Math.min(w, h) * 0.38;

      // Concentric shields
      ctx.strokeStyle = "rgba(77, 155, 255, 0.25)";
      ctx.lineWidth = 1;
      for (let r = maxR * 0.33; r <= maxR; r += maxR * 0.33) {
        ctx.beginPath();
        ctx.arc(cx, cy, r, 0, Math.PI * 2);
        ctx.stroke();
      }

      // Sweep beam
      const angle = (t * 0.0018) % (Math.PI * 2);
      ctx.strokeStyle = "#c8ff2e";
      ctx.lineWidth = 2;
      ctx.beginPath();
      ctx.moveTo(cx, cy);
      ctx.lineTo(cx + Math.cos(angle) * maxR, cy + Math.sin(angle) * maxR);
      ctx.stroke();

      // Verified session blips
      const blips = [0.6, 2.3, 4.1, 5.2];
      blips.forEach((b, i) => {
        const bx = cx + Math.cos(b) * (maxR * (0.45 + (i % 2) * 0.35));
        const by = cy + Math.sin(b) * (maxR * (0.45 + (i % 2) * 0.35));
        ctx.fillStyle = "#c8ff2e";
        ctx.beginPath();
        ctx.arc(bx, by, 3, 0, Math.PI * 2);
        ctx.fill();
      });
    }

    let isProjectsVisible = false;
    let lastProjFrame = 0;
    const projSec = $("#projects");
    if (projSec && "IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => { isProjectsVisible = entries[0]?.isIntersecting ?? false; },
        { threshold: 0.02 }
      ).observe(projSec);
    }

    function loop(t) {
      if (!prefersReducedMotion) requestAnimationFrame(loop);
      if ((!isProjectsVisible && lastProjFrame > 0) || document.hidden) return;
      if (t - lastProjFrame < 36) return; // Smooth ~28fps cap for ambient charts
      lastProjFrame = t;

      states.forEach((s) => {
        const { ctx, w, h, type } = s;
        ctx.clearRect(0, 0, w, h);
        if (type === "webrtc") drawWebRTC(ctx, w, h, t);
        else if (type === "ai-exam") drawAiExam(ctx, w, h, t);
        else if (type === "bi-kpi") drawBiKpi(ctx, w, h, t);
        else if (type === "ml-cluster") drawMlCluster(ctx, w, h, t);
        else if (type === "proctor-radar") drawProctorRadar(ctx, w, h, t);
      });
    }
    requestAnimationFrame(loop);
  }

  /* ==================== 8. INTERACTIVE PHYSICS SKILL CONSTELLATION ==================== */
  function initSkillConstellation() {
    const canvas = $("#constellationCanvas");
    const readout = $("#constellationReadout");
    if (!canvas) return;
    const ctx = canvas.getContext("2d");

    const CLUSTER_COLOR = {
      web: "#22d3ee",
      data: "#818cf8",
      infra: "#f472b6",
      ops: "#fbbf24"
    };

    const rawNodes = [
      { id: "Next.js", cluster: "web", r: 22, desc: "Full-stack React framework powering Mana Mingle & IQ Earners" },
      { id: "TypeScript", cluster: "web", r: 20, desc: "End-to-end type safety across frontend and API routes" },
      { id: "React.js", cluster: "web", r: 18, desc: "Component architectures, hooks & interactive UI state" },
      { id: "Node.js", cluster: "web", r: 17, desc: "REST APIs, WebSocket signalling & server logic" },
      { id: "WebRTC", cluster: "web", r: 16, desc: "Peer-to-peer real-time video & audio streaming" },
      { id: "Python", cluster: "data", r: 22, desc: "Data analysis, ML pipelines & automation (IIT Madras NPTEL)" },
      { id: "scikit-learn", cluster: "data", r: 17, desc: "Classification models, feature engineering & evaluation" },
      { id: "pandas", cluster: "data", r: 16, desc: "Data cleaning, wrangling & statistical exploration" },
      { id: "Power BI", cluster: "data", r: 19, desc: "Interactive executive KPI dashboards & DAX analytics" },
      { id: "SQL", cluster: "data", r: 18, desc: "Analytical querying & relational schema design" },
      { id: "Supabase", cluster: "infra", r: 18, desc: "Postgres, auth & real-time backend infrastructure" },
      { id: "PostgreSQL", cluster: "infra", r: 16, desc: "Relational data modeling & indexed queries" },
      { id: "Docker", cluster: "infra", r: 15, desc: "Containerized builds & reproducible deployments" },
      { id: "AWS / Vercel", cluster: "infra", r: 17, desc: "Cloud hosting, CI/CD & AWS Virtual Internship" },
      { id: "Sales & CX", cluster: "ops", r: 18, desc: "Customer consultation, lead qualification & CRM accuracy" },
      { id: "MS 365", cluster: "ops", r: 15, desc: "Excel reporting, Outlook, Teams & ticket workflows" }
    ];

    const edges = [
      ["Next.js", "TypeScript"], ["Next.js", "React.js"], ["Next.js", "Supabase"], ["Next.js", "AWS / Vercel"],
      ["Node.js", "WebRTC"], ["Node.js", "TypeScript"], ["Node.js", "PostgreSQL"],
      ["Python", "scikit-learn"], ["Python", "pandas"], ["Python", "SQL"],
      ["Power BI", "SQL"], ["Power BI", "MS 365"], ["Power BI", "Sales & CX"],
      ["Supabase", "PostgreSQL"], ["Docker", "AWS / Vercel"], ["Sales & CX", "MS 365"]
    ];

    let w = 600, h = 420, dpr = 1;
    let activeCluster = "all";
    let hoveredNode = null;
    let draggedNode = null;

    const nodes = rawNodes.map((n, i) => {
      const ang = (i / rawNodes.length) * Math.PI * 2;
      return {
        ...n,
        x: 300 + Math.cos(ang) * 140,
        y: 210 + Math.sin(ang) * 110,
        vx: 0,
        vy: 0
      };
    });

    const nodeById = Object.fromEntries(nodes.map((n) => [n.id, n]));

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth || 600;
      h = canvas.clientHeight || 420;
      canvas.width = Math.floor(w * dpr);
      canvas.height = Math.floor(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }
    resize();
    window.addEventListener("resize", resize);

    // Cluster toolbar buttons
    $$(".cluster-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        $$(".cluster-btn").forEach((b) => b.classList.remove("active"));
        btn.classList.add("active");
        activeCluster = btn.dataset.cluster;
      });
    });

    function getPointerPos(e) {
      const rect = canvas.getBoundingClientRect();
      return { x: e.clientX - rect.left, y: e.clientY - rect.top };
    }

    function findNode(px, py) {
      for (let i = nodes.length - 1; i >= 0; i--) {
        const n = nodes[i];
        if (Math.hypot(px - n.x, py - n.y) <= n.r + 6) return n;
      }
      return null;
    }

    canvas.addEventListener("pointerdown", (e) => {
      const p = getPointerPos(e);
      const hit = findNode(p.x, p.y);
      if (hit) {
        draggedNode = hit;
        canvas.setPointerCapture(e.pointerId);
      }
    });

    canvas.addEventListener("pointermove", (e) => {
      const p = getPointerPos(e);
      if (draggedNode) {
        draggedNode.x = p.x;
        draggedNode.y = p.y;
        draggedNode.vx = 0;
        draggedNode.vy = 0;
      }
      const hit = findNode(p.x, p.y);
      hoveredNode = hit;
      if (readout) {
        readout.innerHTML = hit
          ? `<span class="mono-tag" style="color:${CLUSTER_COLOR[hit.cluster]}">${hit.id}</span> <span class="mono-tag">// ${hit.desc}</span>`
          : `<span class="mono-tag">ACTIVE NODE // HOVER OR DRAG NODES TO INSPECT CONNECTIONS</span>`;
      }
    });

    canvas.addEventListener("pointerup", () => { draggedNode = null; });
    canvas.addEventListener("pointerleave", () => { draggedNode = null; hoveredNode = null; });

    let isSkillsVisible = false;
    let lastSkillFrame = 0;
    const skillsSec = $("#skills");
    if (skillsSec && "IntersectionObserver" in window) {
      new IntersectionObserver(
        (entries) => { isSkillsVisible = entries[0]?.isIntersecting ?? false; },
        { threshold: 0.02 }
      ).observe(skillsSec);
    }

    function tick(t) {
      requestAnimationFrame(tick);
      if ((!isSkillsVisible && lastSkillFrame > 0) || document.hidden) return;
      if (t - lastSkillFrame < 24 && !draggedNode) return;
      lastSkillFrame = t;

      const cx = w / 2;
      const cy = h / 2 - 10;

      // Force simulation: gentle center gravity + repulsion + spring edges
      for (let i = 0; i < nodes.length; i++) {
        const a = nodes[i];
        if (a === draggedNode) continue;
        a.vx += (cx - a.x) * 0.0009;
        a.vy += (cy - a.y) * 0.0009;

        for (let j = i + 1; j < nodes.length; j++) {
          const b = nodes[j];
          const dx = b.x - a.x;
          const dy = b.y - a.y;
          const dist = Math.hypot(dx, dy) || 1;
          const minDist = a.r + b.r + 34;
          if (dist < minDist) {
            const force = (minDist - dist) * 0.018;
            const fx = (dx / dist) * force;
            const fy = (dy / dist) * force;
            if (a !== draggedNode) { a.vx -= fx; a.vy -= fy; }
            if (b !== draggedNode) { b.vx += fx; b.vy += fy; }
          }
        }
      }

      // Edge springs
      for (const [idA, idB] of edges) {
        const a = nodeById[idA];
        const b = nodeById[idB];
        const dx = b.x - a.x;
        const dy = b.y - a.y;
        const dist = Math.hypot(dx, dy) || 1;
        const target = 105;
        const force = (dist - target) * 0.003;
        const fx = (dx / dist) * force;
        const fy = (dy / dist) * force;
        if (a !== draggedNode) { a.vx += fx; a.vy += fy; }
        if (b !== draggedNode) { b.vx -= fx; b.vy -= fy; }
      }

      // Integrate velocity & clamp inside stage
      for (const n of nodes) {
        if (n === draggedNode) continue;
        n.vx *= 0.88;
        n.vy *= 0.88;
        n.x = Math.max(n.r + 16, Math.min(w - n.r - 16, n.x + n.vx));
        n.y = Math.max(n.r + 16, Math.min(h - n.r - 56, n.y + n.vy));
      }

      // Render
      ctx.clearRect(0, 0, w, h);
      const isPaper = document.documentElement.getAttribute("data-theme") === "paper";

      // Draw edges
      for (const [idA, idB] of edges) {
        const a = nodeById[idA];
        const b = nodeById[idB];
        const connectedToHover = hoveredNode && (hoveredNode === a || hoveredNode === b);
        const matchesCluster = activeCluster === "all" || a.cluster === activeCluster || b.cluster === activeCluster;
        const alpha = connectedToHover ? 0.8 : matchesCluster ? 0.2 : 0.05;

        ctx.strokeStyle = connectedToHover
          ? CLUSTER_COLOR[hoveredNode.cluster]
          : isPaper ? `rgba(12,15,20,${alpha})` : `rgba(255,255,255,${alpha})`;
        ctx.lineWidth = connectedToHover ? 1.8 : 1;
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.stroke();
      }

      // Draw nodes
      for (const n of nodes) {
        const matchesCluster = activeCluster === "all" || n.cluster === activeCluster;
        const isHover = hoveredNode === n;
        const col = CLUSTER_COLOR[n.cluster];
        const alpha = matchesCluster || isHover ? 1 : 0.22;

        ctx.save();
        ctx.globalAlpha = alpha;

        if (isHover) {
          ctx.beginPath();
          ctx.arc(n.x, n.y, n.r + 9, 0, Math.PI * 2);
          ctx.fillStyle = `${col}26`;
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
        ctx.fillStyle = isPaper ? "#ffffff" : "#0b0f18";
        ctx.fill();
        ctx.lineWidth = isHover ? 2.4 : 1.5;
        ctx.strokeStyle = col;
        ctx.stroke();

        ctx.fillStyle = isPaper ? "#0c0f14" : "#f3f5f8";
        ctx.font = `600 10.5px "JetBrains Mono", monospace`;
        ctx.textAlign = "center";
        ctx.textBaseline = "middle";
        ctx.fillText(n.id, n.x, n.y);
        ctx.restore();
      }
    }

    requestAnimationFrame(tick);
  }

  /* ==================== 9. SCROLL SYSTEMS (PROGRESS, MARQUEE, SPINE, REVEAL) ==================== */
  function initScrollSystems() {
    const progressBar = $("#scrollProgress");
    const ribbon = $("#ribbonTrack");
    const timelineWrap = $("#timelineWrap");
    const spineFill = $("#timelineSpineFill");

    let lastScrollY = window.scrollY;
    let ribbonOffset = 0;
    let scrollVelocity = 0;

    window.addEventListener("scroll", () => {
      const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
      const pct = maxScroll > 0 ? (window.scrollY / maxScroll) * 100 : 0;
      if (progressBar) progressBar.style.width = `${pct}%`;

      scrollVelocity = Math.max(-28, Math.min(28, (window.scrollY - lastScrollY) * 0.45));
      lastScrollY = window.scrollY;

      // Scroll-linked timeline spine fill
      if (timelineWrap && spineFill) {
        const rect = timelineWrap.getBoundingClientRect();
        const vh = window.innerHeight;
        const progress = Math.max(0, Math.min(1, (vh * 0.65 - rect.top) / (rect.height || 1)));
        spineFill.style.height = `${progress * 100}%`;
      }
    }, { passive: true });

    // Velocity-reactive marquee ribbon
    if (ribbon && !prefersReducedMotion) {
      const animateRibbon = () => {
        scrollVelocity *= 0.92;
        ribbonOffset -= 0.55 + Math.abs(scrollVelocity) * 0.25;
        const half = ribbon.scrollWidth / 2;
        if (half > 0 && Math.abs(ribbonOffset) >= half) ribbonOffset = 0;
        ribbon.style.transform = `translate3d(${ribbonOffset}px, 0, 0) skewX(${scrollVelocity * 0.22}deg)`;
        requestAnimationFrame(animateRibbon);
      };
      requestAnimationFrame(animateRibbon);
    }

    // IntersectionObserver for scroll reveals + metric counters
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("in-view");
            const counters = $$(".counter", entry.target);
            counters.forEach(animateCounter);
            observer.unobserve(entry.target);
          }
        });
      },
      { threshold: 0.14 }
    );

    $$(".reveal-up").forEach((el) => observer.observe(el));
  }

  function animateCounter(el) {
    if (el.dataset.counted) return;
    el.dataset.counted = "1";
    const target = Number(el.dataset.target || 0);
    const start = performance.now();
    const duration = 900;
    const step = (now) => {
      const p = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  function triggerInitialReveals() {
    // Cipher-scramble hero eyebrow
    $$(".scramble-text").forEach((el) => {
      const final = el.dataset.text || el.textContent;
      if (prefersReducedMotion) return;
      const chars = "ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789/·";
      let frame = 0;
      const total = 24;
      const id = setInterval(() => {
        frame++;
        const revealed = Math.floor((frame / total) * final.length);
        el.textContent = final
          .split("")
          .map((ch, idx) => (idx < revealed || ch === " " ? ch : chars[Math.floor(Math.random() * chars.length)]))
          .join("");
        if (frame >= total) {
          el.textContent = final;
          clearInterval(id);
        }
      }, 28);
    });
  }

  /* ==================== 10. PROJECT FILTER & ARCHITECTURE MODAL ==================== */
  function initProjectsUI() {
    const pills = $$(".filter-pill");
    const cards = $$(".project-card");

    pills.forEach((pill) => {
      pill.addEventListener("click", () => {
        pills.forEach((p) => { p.classList.remove("active"); p.setAttribute("aria-selected", "false"); });
        pill.classList.add("active");
        pill.setAttribute("aria-selected", "true");
        const filter = pill.dataset.filter;
        cards.forEach((c) => {
          const match = filter === "all" || c.dataset.category === filter;
          c.classList.toggle("is-hidden", !match);
        });
      });
    });

    const modal = $("#projectModal");
    const closeBtn = $("#modalClose");

    function openProject(key) {
      const data = PROJECTS[key];
      if (!data || !modal) return;
      activeModalProjectId = key;
      const ans = $("#modalAiAnswer");
      if (ans) { ans.hidden = true; ans.textContent = ""; }
      const inp = $("#modalAiInput");
      if (inp) inp.value = "";
      $("#modalIndex").textContent = data.index;
      $("#modalTitle").textContent = data.title;
      $("#modalSubtitle").textContent = data.subtitle;

      $("#modalDiagram").innerHTML = data.diagram
        .map((step, i) => `<span class="arch-node">${step}</span>${i < data.diagram.length - 1 ? `<span class="arch-arrow">→</span>` : ""}`)
        .join("");

      $("#modalHighlights").innerHTML = data.highlights.map((h) => `<li>${h}</li>`).join("");
      $("#modalTags").innerHTML = data.tags.map((t) => `<span>${t}</span>`).join("");
      $("#modalMeta").innerText = data.meta;

      const previewWrap = $("#modalPreviewWrap");
      const previewImg = $("#modalPreviewImg");
      if (previewWrap && previewImg) {
        if (data.image) {
          previewImg.src = data.image;
          previewImg.alt = `${data.title} screenshot`;
          previewWrap.hidden = false;
        } else {
          previewWrap.hidden = true;
        }
      }

      const liveBtn = $("#modalLiveBtn");
      if (liveBtn) {
        if (data.url) {
          liveBtn.href = data.url;
          liveBtn.hidden = false;
        } else {
          liveBtn.hidden = true;
        }
      }

      modal.hidden = false;
      document.body.style.overflow = "hidden";
    }

    function closeProject() {
      if (!modal) return;
      modal.hidden = true;
      document.body.style.overflow = "";
    }

    cards.forEach((card) => {
      card.addEventListener("click", () => openProject(card.dataset.project));
      card.addEventListener("keydown", (e) => {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          openProject(card.dataset.project);
        }
      });
    });

    if (closeBtn) closeBtn.addEventListener("click", closeProject);
    if (modal) modal.addEventListener("click", (e) => { if (e.target === modal) closeProject(); });
    window.addEventListener("keydown", (e) => { if (e.key === "Escape" && modal && !modal.hidden) closeProject(); });
  }

  /* ==================== 11. COMMAND PALETTE (⌘K) ==================== */
  function initCommandPalette() {
    const cmdModal = $("#cmdModal");
    const cmdInput = $("#cmdInput");
    const cmdList = $("#cmdList");
    const cmdTrigger = $("#cmdTrigger");
    const cmdClose = $("#cmdClose");
    if (!cmdModal || !cmdInput || !cmdList) return;

    const actions = [
      { label: "Jump to Selected Work", hint: "SECTION", run: () => location.hash = "#projects" },
      { label: "Launch Roledost (roledost.app)", hint: "LIVE", run: () => window.open("https://roledost.app", "_blank", "noopener") },
      { label: "Launch IQ Earners (iqearners.online)", hint: "LIVE", run: () => window.open("https://iqearners.online", "_blank", "noopener") },
      { label: "Launch Helloooo (helloooo.site)", hint: "LIVE", run: () => window.open("https://helloooo.site", "_blank", "noopener") },
      { label: "Launch Sri Kamala Hospital (srikamalahospital.online)", hint: "LIVE", run: () => window.open("https://srikamalahospital.online", "_blank", "noopener") },
      { label: "Open DocuMind AI (GitHub · RAG / NLP)", hint: "REPO", run: () => window.open("https://github.com/chamakurilokesh866/documind-ai", "_blank", "noopener") },
      { label: "Explore Interactive Skill Graph", hint: "SECTION", run: () => location.hash = "#skills" },
      { label: "View Career Trajectory", hint: "SECTION", run: () => location.hash = "#trajectory" },
      { label: "View Verified Credentials", hint: "SECTION", run: () => location.hash = "#credentials" },
      { label: "Contact / Initiate Signal", hint: "SECTION", run: () => location.hash = "#contact" },
      { label: "Copy Email (chamakurilokeshde@gmail.com)", hint: "COPY", run: () => copyToClipboard("chamakurilokeshde@gmail.com") },
      { label: "Toggle Obsidian / Atelier Paper Theme", hint: "THEME", run: toggleTheme },
      { label: "Open GitHub Profile", hint: "LINK", run: () => window.open("https://github.com/chamakurilokesh866", "_blank", "noopener") },
      { label: "Open LinkedIn Profile", hint: "LINK", run: () => window.open("https://linkedin.com/in/lokeshchamakuri", "_blank", "noopener") }
    ];

    function render(query = "") {
      const q = query.trim().toLowerCase();
      const filtered = actions.filter((a) => a.label.toLowerCase().includes(q) || a.hint.toLowerCase().includes(q));
      cmdList.innerHTML = filtered
        .map((a, idx) => `<button type="button" class="cmd-item" data-idx="${idx}"><span>${a.label}</span><span class="mono-tag">${a.hint}</span></button>`)
        .join("");

      $$(".cmd-item", cmdList).forEach((btn, idx) => {
        btn.addEventListener("click", () => {
          close();
          filtered[idx].run();
        });
      });
    }

    function open() {
      cmdModal.hidden = false;
      cmdInput.value = "";
      render("");
      setTimeout(() => cmdInput.focus(), 20);
    }

    function close() {
      cmdModal.hidden = true;
    }

    if (cmdTrigger) cmdTrigger.addEventListener("click", open);
    if (cmdClose) cmdClose.addEventListener("click", close);
    cmdModal.addEventListener("click", (e) => { if (e.target === cmdModal) close(); });
    cmdInput.addEventListener("input", () => render(cmdInput.value));

    window.addEventListener("keydown", (e) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        cmdModal.hidden ? open() : close();
      } else if (e.key === "Escape" && !cmdModal.hidden) {
        close();
      }
    });
  }

  /* ==================== 12. COPY BUTTONS & SIGNAL FORM ==================== */
  function initContact() {
    $$(".copy-btn").forEach((btn) => {
      btn.addEventListener("click", () => copyToClipboard(btn.dataset.copy));
    });

    const form = $("#signalForm");
    if (!form) return;
    form.addEventListener("submit", async (e) => {
      e.preventDefault();
      const name = $("#senderName").value.trim();
      const email = $("#senderEmail").value.trim();
      const msg = $("#senderMessage").value.trim();
      const noteEl = $("#formNote");
      try {
        const res = await fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ name, email, message: msg })
        });
        if (!res.ok) throw new Error("API unavailable");
        showToast("MESSAGE SENT TO LOKESH'S INBOX");
        if (noteEl) noteEl.textContent = "Message received! Lokesh will get back to you soon.";
        form.reset();
      } catch {
        const subject = encodeURIComponent(`Portfolio Inquiry from ${name}`);
        const body = encodeURIComponent(`From: ${name} (${email})\n\n${msg}`);
        showToast("OPENING EMAIL CLIENT");
        window.location.href = `mailto:chamakurilokeshde@gmail.com?subject=${subject}&body=${body}`;
        form.reset();
      }
    });
  }

  /* ==================== 5B. 3D HOLOGRAPHIC PORTRAIT RIG ==================== */
  function initPortrait3D() {
    const rig = $("#portraitRig");
    if (!rig || prefersReducedMotion) return;

    let targetRx = 0, targetRy = 0;
    let curRx = 0, curRy = 0;
    let isHovering = false;

    rig.addEventListener("mousemove", (e) => {
      const rect = rig.getBoundingClientRect();
      const px = (e.clientX - rect.left) / rect.width;
      const py = (e.clientY - rect.top) / rect.height;
      targetRx = (0.5 - py) * 20;
      targetRy = (px - 0.5) * 22;
      isHovering = true;
      rig.style.setProperty("--px", `${px * 100}%`);
      rig.style.setProperty("--py", `${py * 100}%`);
    });

    rig.addEventListener("mouseleave", () => {
      isHovering = false;
      rig.style.setProperty("--px", "50%");
      rig.style.setProperty("--py", "35%");
    });

    function animate(t) {
      if (!isHovering) {
        // Gentle idle 3D holographic breathing float
        targetRx = Math.sin(t * 0.0011) * 4.5;
        targetRy = Math.cos(t * 0.00085) * 6.5;
      }
      curRx += (targetRx - curRx) * 0.085;
      curRy += (targetRy - curRy) * 0.085;
      rig.style.transform = `rotateX(${curRx.toFixed(2)}deg) rotateY(${curRy.toFixed(2)}deg)`;
      requestAnimationFrame(animate);
    }
    requestAnimationFrame(animate);
  }

  /* ==================== 12B. MOBILE NAV SHEET ==================== */
  function initMobileNav() {
    const btn = $("#mobileMenuBtn");
    const sheet = $("#mobileNavSheet");
    if (!btn || !sheet) return;

    const close = () => {
      sheet.hidden = true;
      btn.setAttribute("aria-expanded", "false");
    };

    btn.addEventListener("click", () => {
      const opening = sheet.hidden;
      sheet.hidden = !opening;
      btn.setAttribute("aria-expanded", String(opening));
    });

    $$(".mobile-nav-link", sheet).forEach((link) => {
      link.addEventListener("click", close);
    });

    document.addEventListener("click", (e) => {
      if (!sheet.hidden && !sheet.contains(e.target) && !btn.contains(e.target)) close();
    });
  }

  /* ==================== 13. LOKESH'S TOUR (NATURAL PAUSED VOICE ENGINE) ==================== */
  function initAvatarGuide() {
    const dock = $("#avatarGuide");
    const orbBtn = $("#avatarOrbBtn");
    const orb3d = $("#avatarOrb3d");
    const minBtn = $("#avatarMinimizeBtn");
    const muteBtn = $("#avatarMuteBtn");
    const muteLabel = $("#avatarMuteLabel");
    const textEl = $("#avatarText");
    const stepBadge = $("#avatarStepBadge");
    const tourBtn = $("#avatarTourBtn");
    const tourLabel = $("#avatarTourLabel");
    const prevBtn = $("#avatarPrevBtn");
    const nextBtn = $("#avatarNextBtn");
    if (!dock || !textEl) return;

    // Natural, conversational scripts broken into short breath-paced sentences
    const TOUR_STOPS = [
      {
        id: "hero",
        badge: "01 / INTRO",
        segments: [
          "Hi, I'm Lokesh.",
          "I'm studying for my Master's in Data Science here in Berlin.",
          "Along with data and analytics, I build and run live web products from scratch."
        ]
      },
      {
        id: "projects",
        badge: "02 / PROJECTS",
        segments: [
          "These are four live websites I built myself.",
          "Roledost helps job seekers send tailored applications without fake experience.",
          "IQ Earners is an exam practice site with sixty courses and timed quizzes.",
          "Helloooo is a real-time video and voice chat app, and Sri Kamala Hospital is a bilingual portal for patients in Suryapet."
        ]
      },
      {
        id: "skills",
        badge: "03 / SKILLS",
        segments: [
          "You can drag any circle in this skills graph.",
          "On the web side, I work mostly with Next.js, TypeScript, React, and Supabase.",
          "For data work, I use Python, pandas, scikit-learn, SQL, and Power BI."
        ]
      },
      {
        id: "trajectory",
        badge: "04 / STORY",
        segments: [
          "Before moving to Berlin for my Master's, I completed my B.Tech in Computer Science.",
          "I also worked as a software intern, and spent time in customer-facing sales, which taught me how to communicate clearly under pressure."
        ]
      },
      {
        id: "credentials",
        badge: "05 / CAREER",
        segments: [
          "I'm based in Berlin and focused on building full-stack products, data pipelines, and applied AI systems.",
          "I'm certified in Python Data Analytics from IIT Madras and AWS Cloud."
        ]
      },
      {
        id: "contact",
        badge: "06 / CONTACT",
        segments: [
          "If you're hiring for a software, data science, or AI engineering team, I'd love to talk.",
          "You can copy my email here, connect on LinkedIn, or send a quick message."
        ]
      }
    ];

    const TOPICS = {
      platforms: {
        badge: "LIVE SITES",
        target: "#projects",
        segments: [
          "I currently run four live sites.",
          "Roledost for tailored job applications, IQ Earners for competitive exam prep, Helloooo for real-time video and voice chat, and a bilingual website for Sri Kamala Hospital."
        ]
      },
      berlin: {
        badge: "CAREER FOCUS",
        target: "#credentials",
        segments: [
          "I'm based in Berlin and open to full-stack software engineering, data science, and AI product roles.",
          "I enjoy owning products end-to-end, from architecture and data modeling to production launch."
        ]
      },
      datascience: {
        badge: "DATA & ML",
        target: "#skills",
        segments: [
          "My data stack includes Python, pandas, scikit-learn, SQL, and Power BI.",
          "I've built a retail KPI dashboard and a machine learning model for health-risk prediction."
        ]
      },
      contact: {
        badge: "CONTACT",
        target: "#contact",
        segments: [
          "The quickest way to reach me is by email at chamakurilokeshde at gmail dot com, or through LinkedIn. I share my phone number directly once we connect."
        ]
      }
    };

    let currentIdx = 0;
    let isTourPlaying = false;
    let isMuted = false;
    let speechRunId = 0;
    let pauseTimer = null;
    let selectedVoice = null;

    // Pick the most natural-sounding English voice available in the user's browser
    function pickNaturalVoice() {
      if (!("speechSynthesis" in window)) return null;
      const voices = window.speechSynthesis.getVoices() || [];
      if (!voices.length) return null;

      const enVoices = voices.filter((v) => /^en(-|_)/i.test(v.lang));
      const priority = [
        (v) => /natural/i.test(v.name) && /en-(US|GB)/i.test(v.lang),
        (v) => /neural|online/i.test(v.name) && /en-(US|GB)/i.test(v.lang),
        (v) => /google us english|google uk english/i.test(v.name),
        (v) => /samantha|daniel|karen|moira|aria|guy|jenny/i.test(v.name),
        (v) => v.default && /^en/i.test(v.lang)
      ];

      for (const test of priority) {
        const found = enVoices.find(test);
        if (found) return found;
      }
      return enVoices[0] || voices[0];
    }

    if ("speechSynthesis" in window) {
      selectedVoice = pickNaturalVoice();
      window.speechSynthesis.onvoiceschanged = () => {
        selectedVoice = pickNaturalVoice();
      };
    }

    function stopSpeech() {
      speechRunId++;
      clearTimeout(pauseTimer);
      dock.classList.remove("speaking");
      if ("speechSynthesis" in window) {
        try { window.speechSynthesis.cancel(); } catch {}
      }
    }

    // Speak sentence-by-sentence with natural breathing pauses between clauses
    function speakSegments(segments, onDone) {
      stopSpeech();
      const runId = speechRunId;
      const fullText = segments.join(" ");
      textEl.textContent = fullText;

      if (isMuted || !("speechSynthesis" in window)) {
        if (onDone) pauseTimer = setTimeout(() => { if (runId === speechRunId) onDone(); }, 4800);
        return;
      }

      // Split any long segment gently on commas/semicolons for natural breathing room
      const chunks = [];
      segments.forEach((seg) => {
        const sub = seg.split(/(?<=[,;—])\s+/).filter(Boolean);
        sub.forEach((part, idx) => {
          const isEndOfSentence = idx === sub.length - 1;
          chunks.push({ text: part, pauseMs: isEndOfSentence ? 520 : 240 });
        });
      });

      const voice = selectedVoice || pickNaturalVoice();

      function speakChunk(i) {
        if (runId !== speechRunId) return;
        if (i >= chunks.length) {
          dock.classList.remove("speaking");
          if (onDone) pauseTimer = setTimeout(() => { if (runId === speechRunId) onDone(); }, 850);
          return;
        }

        const chunk = chunks[i];
        try {
          const utter = new SpeechSynthesisUtterance(chunk.text);
          if (voice) utter.voice = voice;
          utter.lang = voice ? voice.lang : "en-US";
          utter.rate = 0.96; // Calm, unhurried natural cadence
          utter.pitch = 1.0;

          utter.onstart = () => {
            if (runId === speechRunId) dock.classList.add("speaking");
          };
          utter.onend = () => {
            if (runId !== speechRunId) return;
            dock.classList.remove("speaking");
            pauseTimer = setTimeout(() => speakChunk(i + 1), chunk.pauseMs);
          };
          utter.onerror = () => {
            if (runId !== speechRunId) return;
            dock.classList.remove("speaking");
            pauseTimer = setTimeout(() => speakChunk(i + 1), 300);
          };

          window.speechSynthesis.speak(utter);
        } catch {
          dock.classList.remove("speaking");
          if (onDone) pauseTimer = setTimeout(() => { if (runId === speechRunId) onDone(); }, 4200);
        }
      }

      speakChunk(0);
    }

    function goToStop(idx, shouldSpeak = true) {
      currentIdx = (idx + TOUR_STOPS.length) % TOUR_STOPS.length;
      const stop = TOUR_STOPS[currentIdx];
      if (stepBadge) stepBadge.textContent = stop.badge;
      const section = document.getElementById(stop.id);
      if (section) section.scrollIntoView({ behavior: "smooth", block: "start" });

      if (shouldSpeak) {
        speakSegments(stop.segments, () => {
          if (isTourPlaying) {
            if (currentIdx < TOUR_STOPS.length - 1) {
              goToStop(currentIdx + 1, true);
            } else {
              stopTour();
              showToast("TOUR FINISHED");
            }
          }
        });
      } else {
        textEl.textContent = stop.segments.join(" ");
      }
    }

    function startTour() {
      isTourPlaying = true;
      dock.classList.remove("minimized");
      if (tourLabel) tourLabel.textContent = "■ Pause Tour";
      goToStop(currentIdx >= TOUR_STOPS.length - 1 ? 0 : currentIdx, true);
    }

    function stopTour() {
      isTourPlaying = false;
      stopSpeech();
      if (tourLabel) tourLabel.textContent = "▶ Play Tour";
    }

    if (tourBtn) tourBtn.addEventListener("click", () => (isTourPlaying ? stopTour() : startTour()));
    if (prevBtn) prevBtn.addEventListener("click", () => { stopTour(); goToStop(currentIdx - 1, true); });
    if (nextBtn) nextBtn.addEventListener("click", () => { stopTour(); goToStop(currentIdx + 1, true); });
    if (minBtn) minBtn.addEventListener("click", () => { stopTour(); dock.classList.add("minimized"); });
    if (orbBtn) orbBtn.addEventListener("click", () => dock.classList.toggle("minimized"));

    if (muteBtn) {
      muteBtn.addEventListener("click", () => {
        isMuted = !isMuted;
        muteBtn.classList.toggle("muted", isMuted);
        if (muteLabel) muteLabel.textContent = isMuted ? "MUTED" : "SOUND ON";
        if (isMuted) stopSpeech();
        showToast(isMuted ? "TOUR VOICE MUTED" : "TOUR VOICE ON");
      });
    }

    $$(".avatar-chip", dock).forEach((chip) => {
      chip.addEventListener("click", () => {
        stopTour();
        const topic = TOPICS[chip.dataset.topic];
        if (!topic) return;
        if (stepBadge) stepBadge.textContent = topic.badge;
        const el = $(topic.target);
        if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
        speakSegments(topic.segments);
      });
    });

    // Quietly update text as user scrolls when tour is not actively playing
    const secObserver = new IntersectionObserver(
      (entries) => {
        if (isTourPlaying) return;
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const idx = TOUR_STOPS.findIndex((s) => s.id === entry.target.id);
            if (idx !== -1 && idx !== currentIdx) {
              currentIdx = idx;
              if (stepBadge) stepBadge.textContent = TOUR_STOPS[idx].badge;
              textEl.textContent = TOUR_STOPS[idx].segments.join(" ");
            }
          }
        });
      },
      { threshold: 0.38 }
    );

    TOUR_STOPS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) secObserver.observe(el);
    });

    if (orb3d && !isTouchDevice && !prefersReducedMotion) {
      window.addEventListener("mousemove", (e) => {
        const rect = orb3d.getBoundingClientRect();
        const dx = Math.max(-1, Math.min(1, (e.clientX - (rect.left + rect.width / 2)) / 320));
        const dy = Math.max(-1, Math.min(1, (e.clientY - (rect.top + rect.height / 2)) / 320));
        orb3d.style.transform = `rotateX(${(-dy * 16).toFixed(1)}deg) rotateY(${(dx * 20).toFixed(1)}deg)`;
      });
    }

    /* Live NVIDIA AI Q&A inside Lokesh's Tour */
    const aiForm = $("#avatarAiForm");
    const aiInput = $("#avatarAiInput");
    const aiHistory = [];
    if (aiForm && aiInput) {
      aiForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const question = aiInput.value.trim();
        if (!question) return;
        stopTour();
        aiInput.value = "";
        aiInput.disabled = true;
        if (stepBadge) stepBadge.textContent = "NVIDIA AI";
        textEl.textContent = "Thinking...";

        try {
          const res = await fetch("/api/ai/chat", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ message: question, lang: currentLang, history: aiHistory.slice(-4) })
          });
          const ct = res.headers.get("content-type") || "";
          const data = ct.includes("application/json") ? await res.json().catch(() => ({})) : {};
          const reply = data.reply || data.error || "Sorry, I couldn't reach the AI right now.";
          aiHistory.push({ role: "user", content: question }, { role: "assistant", content: reply });
          if (stepBadge) stepBadge.textContent = data.provider === "nvidia-nim" ? "NVIDIA NIM" : "LOKESH AI";
          const sentences = reply.split(/(?<=[.!?])\s+/).filter(Boolean);
          speakSegments(sentences.length ? sentences : [reply]);
        } catch {
          textEl.textContent = "Could not reach the AI server. Try again or email chamakurilokeshde@gmail.com.";
        } finally {
          aiInput.disabled = false;
          aiInput.focus();
        }
      });
    }
  }

  /* ==================== 14. LIVE CMS HYDRATION FROM ADMIN ==================== */
  async function hydrateFromCms() {
  if (location.hostname.endsWith("github.io")) return; // static host has no CMS API
    try {
      const res = await fetch("/api/content", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      const p = data.profile || {};
      if (currentLang === "en") {
        if (p.eyebrow) {
          const ey = $(".hero-eyebrow");
          if (ey) { ey.dataset.text = p.eyebrow; ey.textContent = p.eyebrow; }
        }
        if (p.availability) {
          const pill = $(".telemetry-pill.highlight .mono-tag");
          if (pill) pill.textContent = p.availability;
        }
        if (p.bio) {
          const lead = $(".hero-lead");
          if (lead) lead.textContent = p.bio;
        }
        if (p.tourGreeting) {
          const t = $("#avatarText");
          if (t) t.textContent = p.tourGreeting;
        }
      }
      if (data.ai && data.ai.enabled === false) {
        const aiForm = $("#avatarAiForm");
        if (aiForm) aiForm.hidden = true;
      }
      if (Array.isArray(data.projects) && data.projects.length) {
        data.projects.forEach((pr) => {
          PROJECTS[pr.id] = {
            index: `${pr.index || "PRJ"} · ${pr.role || ""}`,
            title: pr.title,
            subtitle: pr.summary,
            url: pr.url || "",
            image: pr.image || "",
            diagram: pr.diagram || ["Frontend", "Backend", "Database"],
            highlights: pr.highlights || [pr.summary],
            tags: pr.tags || [],
            meta: pr.meta || (pr.domain ? `URL: ${pr.domain}` : "")
          };
        });
      }
    } catch {
      // Static mode fallback: keep built-in HTML content untouched
    }
  }

  /* ==================== 15. BILINGUAL EN/DE SWITCH, FIT CHECKER & MODAL Q&A ==================== */
  function initBilingualAndAiTools() {
    const I18N = {
      en: {
        navProjects: "Projects",
        navSkills: "Skills",
        navExp: "Experience",
        navEdu: "Education",
        navContact: "Contact",
        navAvailable: "Available",
        heroAvail: "DATA SCIENTIST & FULL-STACK ENGINEER · BERLIN",
        heroEyebrow: "M.SC. DATA SCIENCE · FULL-STACK SOFTWARE ENGINEER · BERLIN",
        heroLead: "Computer Science graduate now pursuing an M.Sc. in Data Science in Berlin. I build and maintain live web products, work with data analytics and machine learning, and bring real customer-facing experience from sales and support.",
        heroCta: "See My Projects",
        m1Label: "Live Websites Built",
        m2Label: "Web, BI & ML Projects",
        m3Label: "Data Science · Berlin",
        m3Sub: "Full-Stack · AI · Analytics",
        scrollCue: "SCROLL TO EXPLORE",
        sec1Num: "01 / SELECTED WORK",
        sec1TitleA: "Projects I've",
        sec1TitleB: "Built",
        sec1Desc: "Four live websites I planned, built, and launched end-to-end, plus three data analytics and machine learning projects. Click any card to read how it works, or visit the live site directly.",
        fAll: "All Projects (7)",
        fWeb: "Live Websites (4)",
        fData: "Data, ML & RAG (3)",
        documindSummary: "A bilingual (English/German) RAG assistant that answers Berlin working-student questions only from trusted documents — hybrid BM25 + TF-IDF retrieval, inline citations, a confidence score, and abstention instead of hallucination. Pure Python, runs fully offline with zero API keys.",
        sec2Num: "02 / SKILLS & TOOLS",
        sec2TitleA: "What I",
        sec2TitleB: "Work With",
        sec2Desc: "Hover or drag any node to see how my web development, data science, database, and customer-facing skills fit together.",
        sec3Num: "03 / EXPERIENCE & EDUCATION",
        sec3TitleA: "My",
        sec3TitleB: "Background",
        sec3Desc: "My path from studying Computer Science in Hyderabad to building live web products and starting my M.Sc. in Berlin.",
        sec4Num: "04 / CERTIFICATIONS & AVAILABILITY",
        sec4TitleA: "Courses &",
        sec4TitleB: "Details",
        sec5Num: "05 / GET IN TOUCH",
        sec5TitleA: "Let's build your next product in",
        sec5Desc: "Open to Software Engineering, Data Science, and AI product opportunities in Berlin or remote. Feel free to email or send a quick message here.",
        formHead: "SEND A QUICK MESSAGE",
        formName: "YOUR NAME / COMPANY",
        formEmail: "EMAIL ADDRESS",
        formMsg: "MESSAGE",
        formBtn: "Send Message",
        formNote: "Saved directly to Lokesh's inbox.",
        fitEyebrow: "RECRUITER TOOL · NVIDIA AI",
        fitTitle: "Check How My Profile Fits Your Role",
        fitSub: "Paste a Data Science, Full-Stack, or AI Engineering job description — get an honest match score, matching skills, and the most relevant projects I've built.",
        fitBtn: "Check Role Fit",
        placeholder: "Paste a job description or requirements here (English or German)...",
        aiPlaceholder: "Ask anything about Lokesh...",
        modalPlaceholder: "Ask a technical question about this project...",
        tourGreeting: "Hi, I'm Lokesh. Press Play Tour if you'd like a quick walkthrough of my projects and background, or ask a question below."
      },
      de: {
        navProjects: "Projekte",
        navSkills: "Skills",
        navExp: "Erfahrung",
        navEdu: "Ausbildung",
        navContact: "Kontakt",
        navAvailable: "Verfügbar",
        heroAvail: "DATA SCIENTIST & FULL-STACK ENTWICKLER · BERLIN",
        heroEyebrow: "M.SC. DATA SCIENCE · FULL-STACK SOFTWAREENTWICKLER · BERLIN",
        heroLead: "Informatik-Absolvent und aktuell im M.Sc. Data Science in Berlin. Ich entwickle und betreibe eigene Live-Webprodukte, arbeite mit Datenanalyse & Machine Learning und bringe echte Erfahrung im Kundenkontakt mit.",
        heroCta: "Projekte ansehen",
        m1Label: "Eigene Live-Websites",
        m2Label: "Web-, BI- & ML-Projekte",
        m3Label: "Data Science · Berlin",
        m3Sub: "Full-Stack · AI · Analytics",
        scrollCue: "NACH UNTEN SCROLLEN",
        sec1Num: "01 / AUSGEWÄHLTE ARBEITEN",
        sec1TitleA: "Meine",
        sec1TitleB: "Projekte",
        sec1Desc: "Vier eigene Live-Websites, die ich komplett geplant und umgesetzt habe, plus zwei Data-Analytics- und Machine-Learning-Projekte. Klicken Sie auf eine Karte für Details.",
        fAll: "Alle Projekte (7)",
        fWeb: "Live-Websites (4)",
        fData: "Daten, ML & RAG (3)",
        documindSummary: "Ein zweisprachiger (Englisch/Deutsch) RAG-Assistent, der Fragen zum Werkstudentenleben in Berlin nur aus vertrauenswürdigen Dokumenten beantwortet — hybride BM25- + TF-IDF-Suche, Quellenangaben, Konfidenzwert und Enthaltung statt Halluzination. Reines Python, läuft komplett offline ohne API-Keys.",
        sec2Num: "02 / SKILLS & TOOLS",
        sec2TitleA: "Womit ich",
        sec2TitleB: "arbeite",
        sec2Desc: "Fahren Sie über einen Knoten oder ziehen Sie ihn, um zu sehen, wie meine Web-, Data-Science-, Datenbank- und Kundenservice-Skills zusammenhängen.",
        sec3Num: "03 / ERFAHRUNG & AUSBILDUNG",
        sec3TitleA: "Mein",
        sec3TitleB: "Werdegang",
        sec3Desc: "Mein Weg vom Informatikstudium in Hyderabad über eigene Live-Webprodukte bis zum M.Sc. Data Science in Berlin.",
        sec4Num: "04 / ZERTIFIKATE & VERFÜGBARKEIT",
        sec4TitleA: "Kurse &",
        sec4TitleB: "Details",
        sec5Num: "05 / KONTAKT",
        sec5TitleA: "Lassen Sie uns gemeinsam bauen in",
        sec5Desc: "Offen für Software Engineering, Data Science und AI-Produktrollen in Berlin oder remote. Schreiben Sie mir gern per E-Mail oder direkt hier.",
        formHead: "KURZE NACHRICHT SENDEN",
        formName: "IHR NAME / UNTERNEHMEN",
        formEmail: "E-MAIL-ADRESSE",
        formMsg: "NACHRICHT",
        formBtn: "Nachricht senden",
        formNote: "Wird direkt in Lokeshs Postfach gespeichert.",
        fitEyebrow: "RECRUITER-TOOL · NVIDIA AI",
        fitTitle: "Prüfen Sie, wie mein Profil zu Ihrer Stelle passt",
        fitSub: "Fügen Sie eine Data-Science-, Full-Stack- oder AI-Engineering-Stellenbeschreibung ein — für einen ehrlichen Match-Score, passende Skills und relevante Projekte.",
        fitBtn: "Passung prüfen",
        placeholder: "Stellenbeschreibung oder Anforderungen hier einfügen (Deutsch oder Englisch)...",
        aiPlaceholder: "Frag etwas über Lokesh (DE/EN)...",
        modalPlaceholder: "Technische Frage zu diesem Projekt stellen...",
        tourGreeting: "Hallo, ich bin Lokesh. Starten Sie gern die Tour oder stellen Sie unten direkt eine Frage auf Deutsch oder Englisch."
      }
    };

    const langBtn = $("#langToggle");
    const langLabel = $("#langToggleLabel");
    function applyLang(lang) {
      currentLang = lang === "de" ? "de" : "en";
      document.documentElement.lang = currentLang;
      try { localStorage.setItem("lc_portfolio_lang", currentLang); } catch {}
      if (langBtn) langBtn.classList.toggle("is-de", currentLang === "de");
      if (langLabel) langLabel.textContent = currentLang === "de" ? "DE" : "EN";
      const dict = I18N[currentLang];
      $$("[data-i18n]").forEach((el) => {
        const key = el.dataset.i18n;
        if (dict[key]) el.textContent = dict[key];
      });
      const jd = $("#fitJdInput");
      if (jd) jd.placeholder = dict.placeholder;
      const aiIn = $("#avatarAiInput");
      if (aiIn) aiIn.placeholder = dict.aiPlaceholder;
      const modIn = $("#modalAiInput");
      if (modIn) modIn.placeholder = dict.modalPlaceholder;
      const tourText = $("#avatarText");
      if (tourText) tourText.textContent = dict.tourGreeting;
    }

    try {
      const savedLang = localStorage.getItem("lc_portfolio_lang");
      if (savedLang === "de" || savedLang === "en") applyLang(savedLang);
      else if (langLabel) langLabel.textContent = "EN";
    } catch {}

    if (langBtn) {
      langBtn.addEventListener("click", () => {
        applyLang(currentLang === "en" ? "de" : "en");
        showToast(currentLang === "de" ? "SPRACHE // DEUTSCH" : "LANGUAGE // ENGLISH");
      });
    }

    // Recruiter Job-Description Fit Checker
    const SAMPLES = {
      data: "Data Analyst / Data Scientist (Berlin): Build executive KPI dashboards in Power BI & Excel, clean and analyze datasets in Python (pandas) and SQL, and develop predictive classification models with scikit-learn. Working language: English.",
      fullstack: "Full-Stack Software Engineer (Berlin / Remote): Build and ship modern production web applications in Next.js, React, TypeScript, and Node.js. Experience with PostgreSQL/Supabase, REST APIs, real-time WebSockets, and cloud deployment.",
      support: "Technical Operations & Customer Solutions Specialist (Berlin): Guide customers and stakeholders, manage Microsoft 365 & CRM workflows, troubleshoot technical issues, and collaborate closely with engineering teams."
    };

    $$(".fit-sample-btn").forEach((btn) => {
      btn.addEventListener("click", () => {
        const jd = $("#fitJdInput");
        if (jd && SAMPLES[btn.dataset.sample]) {
          jd.value = SAMPLES[btn.dataset.sample];
          jd.focus();
        }
      });
    });

    const fitForm = $("#fitCheckForm");
    if (fitForm) {
      fitForm.addEventListener("submit", async (e) => {
        e.preventDefault();
        const jd = $("#fitJdInput").value.trim();
        const status = $("#fitStatus");
        const resultBox = $("#fitResult");
        if (jd.length < 15) {
          if (status) status.textContent = "Please paste a bit more of the job description.";
          return;
        }
        if (status) status.textContent = currentLang === "de" ? "Analysiere Passung..." : "Analyzing role fit...";
        try {
          const res = await fetch("/api/ai/fit-check", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ jobDescription: jd, lang: currentLang })
          });
          const ct = res.headers.get("content-type") || "";
          const data = ct.includes("application/json") ? await res.json().catch(() => ({})) : {};
          if (!res.ok) throw new Error(data.error || "The AI fit checker is unavailable right now. Please email Lokesh directly.");
          $("#fitScoreNum").textContent = `${Math.round(data.score || 80)}%`;
          $("#fitSummary").textContent = data.summary || "";
          $("#fitSkills").innerHTML = (data.matchedSkills || []).map((s) => `<span>${s}</span>`).join("");
          $("#fitProjects").innerHTML = (data.relevantProjects || []).map((p) => `<li>${p}</li>`).join("");
          $("#fitHonestNote").textContent = data.honestNote || "";
          resultBox.hidden = false;
          if (status) status.textContent = data.provider === "nvidia-nim" ? "Powered by NVIDIA NIM" : "Instant Match Ready";
        } catch (err) {
          status.textContent = "The AI fit checker is unavailable right now. Please try again later or email Lokesh directly.";
        }
      });
    }

    // Smart Project Q&A inside Project Modal
    const modalForm = $("#modalAiForm");
    const modalInput = $("#modalAiInput");
    const modalAnswer = $("#modalAiAnswer");

    async function askProjectQuestion(q) {
      if (!q || !activeModalProjectId || !modalAnswer) return;
      modalAnswer.hidden = false;
      modalAnswer.textContent = currentLang === "de" ? "Einen Moment..." : "Thinking...";
      try {
        const res = await fetch("/api/ai/chat", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ message: q, projectId: activeModalProjectId, lang: currentLang })
        });
        const ct = res.headers.get("content-type") || "";
        const data = ct.includes("application/json") ? await res.json().catch(() => ({})) : {};
        modalAnswer.textContent = data.reply || data.error || "Could not get an answer right now.";
      } catch {
        modalAnswer.textContent = "Could not reach the AI server.";
      }
    }

    if (modalForm && modalInput) {
      modalForm.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = modalInput.value.trim();
        if (!q) return;
        modalInput.value = "";
        askProjectQuestion(q);
      });
    }

    $$(".modal-q-chip").forEach((chip) => {
      chip.addEventListener("click", () => askProjectQuestion(chip.dataset.q));
    });
  }

  /* ==================== 16. CLIENT-SIDE RIGHT-CLICK & DEVTOOLS GUARD ==================== */
  function initClientProtection() {
    document.addEventListener("contextmenu", (e) => {
      e.preventDefault();
    });

    document.addEventListener("dragstart", (e) => {
      if (e.target && e.target.tagName === "IMG") e.preventDefault();
    });

    document.addEventListener("keydown", (e) => {
      const key = (e.key || "").toUpperCase();
      const ctrlOrMeta = e.ctrlKey || e.metaKey;
      const blocked =
        key === "F12" ||
        (ctrlOrMeta && e.shiftKey && (key === "I" || key === "J" || key === "C")) ||
        (ctrlOrMeta && key === "U") ||
        (e.metaKey && e.altKey && (key === "I" || key === "J" || key === "C"));
      if (blocked) {
        e.preventDefault();
        e.stopPropagation();
      }
    }, true);
  }

  /* ==================== BOOT ==================== */
  initClientProtection();
  initTheme();
  initBerlinClock();
  initCursor();
  initMagneticAndTilt();
  initPortrait3D();
  initHeroCanvas();
  initProjectCanvases();
  initSkillConstellation();
  initScrollSystems();
  initProjectsUI();
  initCommandPalette();
  initContact();
  initMobileNav();
  initAvatarGuide();
  initBilingualAndAiTools();
  hydrateFromCms();
  initPreloader();
})();
