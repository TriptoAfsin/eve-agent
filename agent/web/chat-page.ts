// The built-in chat page, served by channels/web.ts. Plain HTML, CSS and JS: no build step, no dependencies.
// Model output is only ever written with textContent, never as HTML.
export const chatPage = /* html */ `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="robots" content="noindex">
<title>Eve Agent</title>
<link rel="icon" href="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='7' fill='%23111'/%3E%3Ccircle cx='16' cy='16' r='7' fill='%23fff'/%3E%3C/svg%3E">
<style>
:root {
  color-scheme: light dark;
  --bg: #fafaf9; --surface: #ffffff; --ink: #1c1917; --muted: #78716c; --line: #e7e5e4;
  --accent: #1c1917; --accent-ink: #fafaf9; --danger: #b91c1c; --focus: #2563eb;
  --font: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
  --mono: ui-monospace, "SF Mono", Menlo, Consolas, monospace;
  --radius: 10px;
}
@media (prefers-color-scheme: dark) {
  :root { --bg: #0c0a09; --surface: #1c1917; --ink: #f5f5f4; --muted: #a8a29e; --line: #292524;
    --accent: #f5f5f4; --accent-ink: #0c0a09; --danger: #f87171; --focus: #60a5fa; }
}
* { box-sizing: border-box; }
html, body { margin: 0; overflow-x: clip; }
body { background: var(--bg); color: var(--ink); font: 16px/1.55 var(--font); min-height: 100dvh; display: flex; flex-direction: column; }
.wrap { width: 100%; max-width: 760px; margin: 0 auto; padding: 0 20px; }
header { border-bottom: 1px solid var(--line); }
header .wrap { display: flex; align-items: center; justify-content: space-between; height: 56px; }
header strong { font-size: 15px; }
button, input, textarea { font: inherit; color: inherit; }
button { border: 1px solid var(--line); background: var(--surface); border-radius: var(--radius); padding: 8px 14px; cursor: pointer; transition: background-color .15s, opacity .15s; }
button.primary { background: var(--accent); color: var(--accent-ink); border-color: var(--accent); }
button:hover { opacity: .88; }
button:disabled { opacity: .45; cursor: not-allowed; }
button:focus-visible, input:focus-visible, textarea:focus-visible { outline: 2px solid var(--focus); outline-offset: 2px; }
input, textarea { width: 100%; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 10px 12px; }
label { display: block; font-size: 14px; color: var(--muted); margin: 14px 0 6px; }
.signin { max-width: 380px; margin: 12vh auto 0; padding: 0 20px; }
.signin h1 { font-size: 24px; margin: 0 0 6px; }
.signin p { color: var(--muted); margin: 0; font-size: 15px; }
.signin code { font-family: var(--mono); font-size: 14px; }
.signin button { width: 100%; margin-top: 18px; padding: 11px; }
.error { color: var(--danger); font-size: 14px; min-height: 22px; margin-top: 10px; }
main { flex: 1; }
#log { padding: 24px 0 140px; display: flex; flex-direction: column; gap: 14px; }
.msg { white-space: pre-wrap; overflow-wrap: anywhere; }
.msg.user { align-self: flex-end; background: var(--surface); border: 1px solid var(--line); border-radius: var(--radius); padding: 10px 14px; max-width: 85%; }
.msg.agent { align-self: stretch; }
.msg.note { color: var(--muted); font-size: 14px; font-family: var(--mono); }
.msg.failed { color: var(--danger); font-size: 14px; }
.empty { color: var(--muted); text-align: center; margin-top: 18vh; }
form.composer { position: fixed; inset: auto 0 0 0; background: linear-gradient(transparent, var(--bg) 30%); padding: 28px 0 18px; }
form.composer .wrap { display: flex; gap: 10px; align-items: flex-end; }
form.composer textarea { resize: none; min-height: 46px; max-height: 200px; }
[hidden] { display: none !important; }
@media (prefers-reduced-motion: reduce) { * { transition: none !important; } }
</style>
</head>
<body>
<section class="signin" id="signin">
  <h1>Eve Agent</h1>
  <p>Sign in with the admin password. It is in Railway: the agent service, then Variables, then <code>ADMIN_PASSWORD</code>.</p>
  <form id="signin-form">
    <label for="username">Username</label>
    <input id="username" name="username" autocomplete="username" value="admin" required>
    <label for="password">Password</label>
    <input id="password" name="password" type="password" autocomplete="current-password" required>
    <button class="primary" type="submit">Sign in</button>
    <div class="error" id="signin-error" role="alert"></div>
  </form>
</section>

<div id="app" hidden>
  <header><div class="wrap"><strong>Eve Agent</strong>
    <span><button type="button" id="new-chat">New chat</button> <button type="button" id="sign-out">Sign out</button></span>
  </div></header>
  <main><div class="wrap" id="log" aria-live="polite"><p class="empty" id="empty">Ask the agent anything.</p></div></main>
  <form class="composer" id="composer"><div class="wrap">
    <textarea id="input" rows="1" placeholder="Message the agent" aria-label="Message"></textarea>
    <button class="primary" type="submit" id="send">Send</button>
  </div></form>
</div>

<noscript><p class="wrap">This chat page needs JavaScript.</p></noscript>

<script>
(() => {
  const $ = (id) => document.getElementById(id);
  const store = sessionStorage;
  let auth = store.getItem("eve-auth");
  let sessionId = null;
  let busy = false;
  let streamAbort = null;
  let streaming = false;
  const parts = new Map();

  const headers = () => ({ "content-type": "application/json", authorization: "Basic " + auth });

  function show(signedIn) {
    $("signin").hidden = signedIn;
    $("app").hidden = !signedIn;
    if (signedIn) $("input").focus(); else $("password").focus();
  }

  function add(kind, text) {
    $("empty")?.remove();
    const el = document.createElement("div");
    el.className = "msg " + kind;
    el.textContent = text;
    $("log").append(el);
    window.scrollTo({ top: document.body.scrollHeight });
    return el;
  }

  function setBusy(value) {
    busy = value;
    $("send").disabled = value;
    $("send").textContent = value ? "Working" : "Send";
  }

  async function check(user, pass) {
    const candidate = btoa(unescape(encodeURIComponent(user + ":" + pass)));
    const res = await fetch("/eve/v1/session", { method: "POST", headers: { authorization: "Basic " + candidate } });
    if (res.status === 401 || res.status === 403) return null;
    if (!res.ok) throw new Error("The agent answered " + res.status + ".");
    sessionId = (await res.json()).sessionId;
    return candidate;
  }

  $("signin-form").addEventListener("submit", async (event) => {
    event.preventDefault();
    $("signin-error").textContent = "";
    try {
      const ok = await check($("username").value.trim(), $("password").value);
      if (!ok) { $("signin-error").textContent = "Wrong username or password."; return; }
      auth = ok; store.setItem("eve-auth", ok); $("password").value = ""; show(true);
      follow(sessionId);
    } catch (error) { $("signin-error").textContent = error.message; }
  });

  $("sign-out").addEventListener("click", () => {
    store.removeItem("eve-auth"); auth = null; sessionId = null; streamAbort?.abort(); show(false);
  });

  $("new-chat").addEventListener("click", () => {
    streamAbort?.abort(); sessionId = null; parts.clear(); setBusy(false);
    $("log").replaceChildren(Object.assign(document.createElement("p"), { className: "empty", id: "empty", textContent: "Ask the agent anything." }));
    $("input").focus();
  });

  let modelError = null;

  // eve can't size a model its catalog doesn't list; say which variable fixes that.
  function explain(message) {
    const unknown = message && message.match(/^Cannot select model "([^"]+)"/);
    if (!unknown) return message;
    return "The model " + unknown[1] + " isn't in the list this build knows. Set MODEL_CONTEXT_WINDOW (its context window in tokens) in Variables, then redeploy.";
  }

  function handle(event) {
    const data = event.data || {};
    switch (event.type) {
      case "content.delta": {
        let el = parts.get(data.partId);
        if (!el) { el = add("agent", ""); parts.set(data.partId, el); }
        el.textContent += data.delta || "";
        break;
      }
      case "content.completed": {
        const el = parts.get(data.partId);
        if (data.kind !== "text") { el?.remove(); break; }
        const target = el || add("agent", "");
        if (typeof data.value === "string") target.textContent = data.value;
        if (data.phase === "narration") target.classList.add("note");
        break;
      }
      case "call.requested": {
        const name = data.capability?.name;
        if (name && !data.capability?.hidden && data.capability?.kind !== "control") add("note", "Running " + name);
        break;
      }
      case "turn.paused":
        add("note", "The agent is waiting for an approval. Answer it from the API or the eve terminal UI.");
        setBusy(false);
        break;
      case "model.settled":
        // A failed model call (a wrong key, an unknown model) ends the turn as cancelled; the reason is only here.
        if (data.outcome === "failed") {
          modelError = data.error?.message || modelError;
          // eve gives every provider's "wrong key" error this Gateway wording, even for a direct Anthropic or DeepSeek key.
          if (modelError === "AI Gateway received no credentials.") {
            modelError = "The model provider rejected the API key. Check the key in Variables, then redeploy.";
          }
        }
        break;
      case "turn.settled":
        if (data.outcome === "failed" || (data.outcome === "cancelled" && modelError)) {
          add("failed", explain(data.error?.message) || modelError || "The turn failed. Check the agent's logs in Railway.");
        }
        modelError = null;
        setBusy(false);
        break;
      case "session.ended":
        sessionId = null; setBusy(false);
        break;
    }
  }

  async function follow(id) {
    streamAbort?.abort();
    const controller = new AbortController();
    streamAbort = controller;
    streaming = true;
    try {
      const res = await fetch("/eve/v1/session/" + encodeURIComponent(id) + "/stream", { headers: headers(), signal: controller.signal });
      if (res.status === 401) { add("failed", "Your password changed. Sign out and sign in again."); setBusy(false); return; }
      if (!res.ok || !res.body) throw new Error("stream " + res.status);
      const reader = res.body.pipeThrough(new TextDecoderStream()).getReader();
      let buffer = "";
      for (;;) {
        const { value, done } = await reader.read();
        if (done) break;
        buffer += value;
        let nl;
        while ((nl = buffer.indexOf("\\n")) >= 0) {
          const line = buffer.slice(0, nl).trim();
          buffer = buffer.slice(nl + 1);
          if (!line) continue;
          let record;
          try { record = JSON.parse(line); } catch { continue; }
          if (record.progress) handle(record.progress);
          for (const fact of record.facts || []) handle(fact);
        }
      }
    } catch (error) {
      if (controller.signal.aborted) return;
      add("failed", "Lost the connection to the agent. Send another message to retry.");
      setBusy(false);
    }
    finally { if (streamAbort === controller) streaming = false; }
    if (streamAbort === controller && sessionId === id && !controller.signal.aborted) setBusy(false);
  }

  async function send(text) {
    setBusy(true);
    add("user", text);
    try {
      if (!sessionId) {
        const res = await fetch("/eve/v1/session", { method: "POST", headers: headers(), body: JSON.stringify({ message: text }) });
        if (res.status === 401) { add("failed", "Your password changed. Sign out and sign in again."); setBusy(false); return; }
        if (!res.ok) throw new Error("The agent answered " + res.status + ".");
        sessionId = (await res.json()).sessionId;
        follow(sessionId);
      } else {
        if (!streaming) follow(sessionId);
        const res = await fetch("/eve/v1/session/" + encodeURIComponent(sessionId), { method: "POST", headers: headers(), body: JSON.stringify({ message: text }) });
        if (res.status === 409) { sessionId = null; return send.retry(text); }
        if (!res.ok) throw new Error("The agent answered " + res.status + ".");
      }
    } catch (error) { add("failed", error.message); setBusy(false); }
  }
  send.retry = async (text) => { $("log").lastElementChild?.remove(); return send(text); };

  $("composer").addEventListener("submit", (event) => {
    event.preventDefault();
    const text = $("input").value.trim();
    if (!text || busy) return;
    $("input").value = ""; $("input").style.height = "";
    send(text);
  });
  $("input").addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey && !event.isComposing) { event.preventDefault(); $("composer").requestSubmit(); }
  });
  $("input").addEventListener("input", (event) => {
    const el = event.target; el.style.height = ""; el.style.height = Math.min(el.scrollHeight, 200) + "px";
  });

  show(Boolean(auth));
})();
</script>
</body>
</html>`;
