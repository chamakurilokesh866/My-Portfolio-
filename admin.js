(() => {
  "use strict";

  const $ = (s, r = document) => r.querySelector(s);
  const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));

  let state = { content: null, messages: [], analytics: {}, nvidia: {} };
  let toastTimer = null;

  function toast(msg) {
    const el = $("#adminToast");
    if (!el) return;
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  async function api(url, opts = {}) {
    const res = await fetch(url, {
      credentials: "same-origin",
      headers: { "Content-Type": "application/json", ...(opts.headers || {}) },
      ...opts
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok) throw new Error(data.error || `HTTP ${res.status}`);
    return data;
  }

  function showLogin() {
    $("#loginScreen").hidden = false;
    $("#dashboardShell").hidden = true;
  }

  function showDashboard() {
    $("#loginScreen").hidden = true;
    $("#dashboardShell").hidden = false;
  }

  async function loadDashboard() {
    const data = await api("/api/admin/dashboard");
    state = data;
    renderStats();
    renderNvidiaTab();
    renderProfileTab();
    renderProjectsTab();
    renderInboxTab();
  }

  function renderStats() {
    const a = state.analytics || {};
    $("#statViews").textContent = String(a.pageViews || 0);
    $("#statAiChats").textContent = String(a.aiChats || 0);
    $("#statMessages").textContent = String((state.messages || []).length);
    const unread = (state.messages || []).filter((m) => !m.read).length;
    $("#unreadCount").textContent = String(unread);
    $("#projectCount").textContent = String((state.content?.projects || []).length);

    const nv = $("#statNvidia");
    if (state.nvidia?.configured) {
      nv.textContent = "Connected";
      nv.classList.add("live");
    } else {
      nv.textContent = "Fallback Mode";
      nv.classList.remove("live");
    }
  }

  function renderNvidiaTab() {
    $("#maskedKeyDisplay").textContent = state.nvidia?.configured
      ? state.nvidia.maskedKey
      : "None (using local fallback answers)";
    $("#nvidiaBaseUrlInput").value = state.nvidia?.baseUrl || "https://integrate.api.nvidia.com/v1";

    const ai = state.content?.ai || {};
    $("#aiEnabledInput").checked = ai.enabled !== false;
    $("#aiSystemPrompt").value = ai.systemPrompt || "";

    const sel = $("#aiModelSelect");
    const customWrap = $("#customModelWrap");
    const customInput = $("#customModelInput");
    const model = ai.model || "meta/llama-3.1-8b-instruct";
    const hasOpt = Array.from(sel.options).some((o) => o.value === model);
    if (hasOpt) {
      sel.value = model;
      customWrap.hidden = true;
    } else {
      sel.value = "custom";
      customWrap.hidden = false;
      customInput.value = model;
    }
  }

  function renderProfileTab() {
    const p = state.content?.profile || {};
    $("#profName").value = p.name || "";
    $("#profLocation").value = p.location || "";
    $("#profEyebrow").value = p.eyebrow || "";
    $("#profAvailability").value = p.availability || "";
    $("#profBio").value = p.bio || "";
    $("#profEmail").value = p.email || "";
    $("#profGithub").value = p.github || "";
    $("#profLinkedin").value = p.linkedin || "";
    $("#profTourGreeting").value = p.tourGreeting || "";
  }

  function escapeAttr(val) {
    return String(val || "").replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;");
  }

  function renderProjectsTab() {
    const list = $("#projectsEditorList");
    const projects = state.content?.projects || [];
    $("#projectCount").textContent = String(projects.length);

    list.innerHTML = projects
      .map(
        (pr, idx) => `
      <div class="proj-edit-card" data-idx="${idx}">
        <div class="proj-edit-head">
          <span class="mono-tag accent">${escapeAttr(pr.index || `PRJ // 0${idx + 1}`)}</span>
          <button type="button" class="btn-danger remove-proj-btn" data-idx="${idx}">Delete</button>
        </div>
        <div class="form-grid">
          <label class="field">
            <span class="mono-tag">TITLE</span>
            <input type="text" data-field="title" value="${escapeAttr(pr.title)}" />
          </label>
          <label class="field">
            <span class="mono-tag">CATEGORY</span>
            <select data-field="category">
              <option value="fullstack" ${pr.category === "fullstack" ? "selected" : ""}>Live Website</option>
              <option value="data" ${pr.category === "data" ? "selected" : ""}>Data &amp; ML</option>
            </select>
          </label>
          <label class="field">
            <span class="mono-tag">ROLE / SUBTITLE TAG</span>
            <input type="text" data-field="role" value="${escapeAttr(pr.role)}" />
          </label>
          <label class="field">
            <span class="mono-tag">LIVE URL (OPTIONAL)</span>
            <input type="url" data-field="url" value="${escapeAttr(pr.url)}" placeholder="https://..." />
          </label>
          <label class="field">
            <span class="mono-tag">SCREENSHOT PATH (OPTIONAL)</span>
            <input type="text" data-field="image" value="${escapeAttr(pr.image)}" placeholder="./assets/roledost.png" />
          </label>
          <label class="field">
            <span class="mono-tag">TAGS (COMMA SEPARATED)</span>
            <input type="text" data-field="tags" value="${escapeAttr((pr.tags || []).join(", "))}" />
          </label>
          <label class="field full">
            <span class="mono-tag">SUMMARY</span>
            <textarea rows="2" data-field="summary">${escapeAttr(pr.summary)}</textarea>
          </label>
        </div>
      </div>`
      )
      .join("");

    $$(".remove-proj-btn", list).forEach((btn) => {
      btn.addEventListener("click", () => {
        const i = Number(btn.dataset.idx);
        state.content.projects.splice(i, 1);
        renderProjectsTab();
      });
    });
  }

  function collectProjectsFromForm() {
    const cards = $$(".proj-edit-card", $("#projectsEditorList"));
    return cards.map((card, idx) => {
      const existing = state.content.projects[idx] || {};
      const get = (f) => card.querySelector(`[data-field="${f}"]`)?.value.trim() || "";
      const url = get("url");
      let domain = "";
      try { if (url) domain = new URL(url).hostname.replace(/^www\./, ""); } catch {}
      return {
        ...existing,
        id: existing.id || `project-${Date.now()}-${idx}`,
        index: `PRJ // ${String(idx + 1).padStart(2, "0")}`,
        title: get("title") || "Untitled Project",
        category: get("category") || "fullstack",
        role: get("role") || "FULL-STACK",
        url,
        domain,
        image: get("image"),
        summary: get("summary"),
        tags: get("tags").split(",").map((s) => s.trim()).filter(Boolean)
      };
    });
  }

  function renderInboxTab() {
    const list = $("#inboxList");
    const msgs = state.messages || [];
    if (!msgs.length) {
      list.innerHTML = `<p class="muted">No messages yet. Any message submitted through your portfolio contact form will appear here.</p>`;
      return;
    }
    list.innerHTML = msgs
      .map(
        (m) => `
      <div class="inbox-item ${m.read ? "" : "unread"}">
        <div class="inbox-meta">
          <div>
            <strong>${escapeAttr(m.name)}</strong>
            <span class="muted"> · ${escapeAttr(m.email)}</span>
          </div>
          <span class="mono-tag muted">${new Date(m.createdAt).toLocaleString()}</span>
        </div>
        <p>${escapeAttr(m.message)}</p>
        <div class="btn-row">
          <button type="button" class="btn-primary ai-triage-btn" data-id="${escapeAttr(m.id)}" data-email="${escapeAttr(m.email)}">AI Summary &amp; Draft Reply</button>
          <a class="btn-ghost" href="mailto:${encodeURIComponent(m.email)}?subject=${encodeURIComponent("Re: Portfolio Inquiry")}">Reply via Email ↗</a>
          <button type="button" class="btn-ghost toggle-read-btn" data-id="${escapeAttr(m.id)}" data-read="${m.read ? "1" : "0"}">${m.read ? "Mark Unread" : "Mark Read"}</button>
          <button type="button" class="btn-danger delete-msg-btn" data-id="${escapeAttr(m.id)}">Delete</button>
        </div>
        <div class="ai-triage-box" id="triage-${escapeAttr(m.id)}" hidden></div>
      </div>`
      )
      .join("");

    $$(".ai-triage-btn", list).forEach((btn) => {
      btn.addEventListener("click", async () => {
        const id = btn.dataset.id;
        const email = btn.dataset.email;
        const box = $(`#triage-${CSS.escape(id)}`);
        if (!box) return;
        box.hidden = false;
        box.innerHTML = `<span class="mono-tag accent">Analyzing message &amp; drafting reply...</span>`;
        try {
          const res = await api(`/api/admin/messages/${encodeURIComponent(id)}/ai-triage`, { method: "POST" });
          const draft = res.draftReply || "";
          box.innerHTML = `
            <div class="triage-top">
              <span class="mono-tag accent">${escapeAttr(res.priority || "Normal")} PRIORITY · ${escapeAttr(res.category || "Inquiry")}</span>
              <span class="mono-tag muted">${escapeAttr(res.provider || "ai")}</span>
            </div>
            <p class="triage-summary">${escapeAttr(res.summary || "")}</p>
            <textarea class="triage-draft" rows="4">${escapeAttr(draft)}</textarea>
            <div class="btn-row">
              <button type="button" class="btn-ghost copy-draft-btn">Copy Draft</button>
              <a class="btn-primary" href="mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent("Re: Portfolio Inquiry")}&body=${encodeURIComponent(draft)}">Open in Email ↗</a>
            </div>
          `;
          box.querySelector(".copy-draft-btn")?.addEventListener("click", () => {
            const val = box.querySelector(".triage-draft")?.value || draft;
            navigator.clipboard?.writeText(val);
            toast("DRAFT REPLY COPIED");
          });
        } catch (err) {
          box.innerHTML = `<span class="error-msg">${escapeAttr(err.message)}</span>`;
        }
      });
    });

    $$(".toggle-read-btn", list).forEach((btn) => {
      btn.addEventListener("click", async () => {
        const read = btn.dataset.read !== "1";
        await api(`/api/admin/messages/${encodeURIComponent(btn.dataset.id)}`, {
          method: "PATCH",
          body: JSON.stringify({ read })
        });
        await loadDashboard();
        toast(read ? "MARKED AS READ" : "MARKED AS UNREAD");
      });
    });

    $$(".delete-msg-btn", list).forEach((btn) => {
      btn.addEventListener("click", async () => {
        await api(`/api/admin/messages/${encodeURIComponent(btn.dataset.id)}`, { method: "DELETE" });
        await loadDashboard();
        toast("MESSAGE DELETED");
      });
    });
  }

  /* ==================== EVENTS ==================== */
  $$(".tab-btn").forEach((btn) => {
    btn.addEventListener("click", () => {
      $$(".tab-btn").forEach((b) => b.classList.remove("active"));
      $$(".tab-panel").forEach((p) => p.classList.remove("active"));
      btn.classList.add("active");
      $(`#tab-${btn.dataset.tab}`)?.classList.add("active");
    });
  });

  $("#aiModelSelect").addEventListener("change", (e) => {
    $("#customModelWrap").hidden = e.target.value !== "custom";
  });

  $("#loginForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const errEl = $("#loginError");
    errEl.hidden = true;
    try {
      await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({ password: $("#loginPassword").value })
      });
      $("#loginPassword").value = "";
      showDashboard();
      await loadDashboard();
      toast("SIGNED IN");
    } catch (err) {
      errEl.textContent = err.message;
      errEl.hidden = false;
    }
  });

  $("#logoutBtn").addEventListener("click", async () => {
    await api("/api/admin/logout", { method: "POST" });
    showLogin();
    toast("SIGNED OUT");
  });

  $("#nvidiaKeyForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    try {
      const res = await api("/api/admin/secrets", {
        method: "PUT",
        body: JSON.stringify({
          nvidiaApiKey: $("#nvidiaApiKeyInput").value,
          nvidiaBaseUrl: $("#nvidiaBaseUrlInput").value
        })
      });
      $("#nvidiaApiKeyInput").value = "";
      state.nvidia = res.nvidia;
      renderStats();
      renderNvidiaTab();
      toast("NVIDIA KEY SAVED SECURELY");
    } catch (err) {
      toast(err.message);
    }
  });

  $("#clearNvidiaBtn").addEventListener("click", async () => {
    const res = await api("/api/admin/secrets", {
      method: "PUT",
      body: JSON.stringify({ nvidiaApiKey: "__CLEAR__" })
    });
    state.nvidia = res.nvidia;
    renderStats();
    renderNvidiaTab();
    toast("NVIDIA KEY REMOVED");
  });

  $("#testNvidiaBtn").addEventListener("click", async () => {
    const out = $("#nvidiaTestOutput");
    out.textContent = "Testing NVIDIA NIM connection...";
    try {
      const res = await api("/api/admin/test-nvidia", { method: "POST" });
      out.textContent = `✓ Connected (${res.model}): "${res.reply}"`;
      toast("NVIDIA NIM CONNECTED");
    } catch (err) {
      out.textContent = `✕ ${err.message}`;
    }
  });

  $("#aiSettingsForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const selVal = $("#aiModelSelect").value;
    const model = selVal === "custom" ? $("#customModelInput").value.trim() : selVal;
    const res = await api("/api/admin/content", {
      method: "PUT",
      body: JSON.stringify({
        ai: {
          enabled: $("#aiEnabledInput").checked,
          model: model || "meta/llama-3.1-8b-instruct",
          systemPrompt: $("#aiSystemPrompt").value.trim()
        }
      })
    });
    state.content = res.content;
    toast("AI SETTINGS SAVED");
  });

  $("#profileForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    const res = await api("/api/admin/content", {
      method: "PUT",
      body: JSON.stringify({
        profile: {
          name: $("#profName").value.trim(),
          location: $("#profLocation").value.trim(),
          eyebrow: $("#profEyebrow").value.trim(),
          availability: $("#profAvailability").value.trim(),
          bio: $("#profBio").value.trim(),
          email: $("#profEmail").value.trim(),
          github: $("#profGithub").value.trim(),
          linkedin: $("#profLinkedin").value.trim(),
          tourGreeting: $("#profTourGreeting").value.trim()
        }
      })
    });
    state.content = res.content;
    toast("PROFILE SAVED TO LIVE SITE");
  });

  $("#addProjectBtn").addEventListener("click", () => {
    state.content.projects.push({
      id: `project-${Date.now()}`,
      index: `PRJ // ${String(state.content.projects.length + 1).padStart(2, "0")}`,
      title: "New Project",
      category: "fullstack",
      role: "FULL-STACK",
      url: "",
      domain: "",
      image: "",
      summary: "Describe what you built and why it matters.",
      tags: ["Next.js", "TypeScript"],
      diagram: ["Frontend", "API", "Database"],
      highlights: ["Built end-to-end."],
      meta: "ROLE: Developer"
    });
    renderProjectsTab();
  });

  $("#saveProjectsBtn").addEventListener("click", async () => {
    const projects = collectProjectsFromForm();
    const res = await api("/api/admin/content", {
      method: "PUT",
      body: JSON.stringify({ projects })
    });
    state.content = res.content;
    renderProjectsTab();
    toast("ALL PROJECTS SAVED LIVE");
  });

  $("#refreshInboxBtn").addEventListener("click", async () => {
    await loadDashboard();
    toast("INBOX REFRESHED");
  });

  $("#passwordForm").addEventListener("submit", async (e) => {
    e.preventDefault();
    await api("/api/admin/secrets", {
      method: "PUT",
      body: JSON.stringify({ newAdminPassword: $("#newAdminPassword").value })
    });
    $("#newAdminPassword").value = "";
    toast("ADMIN PASSWORD UPDATED");
  });

  /* ==================== BOOT ==================== */
  (async () => {
    try {
      const sess = await api("/api/admin/session");
      if (sess.authenticated) {
        showDashboard();
        await loadDashboard();
      } else {
        showLogin();
      }
    } catch {
      showLogin();
    }
  })();
})();
