// Markdown for the built-in chat page: headings, paragraphs, bold, italic, strikethrough, inline code, links,
// blockquotes, nested and task lists, tables with alignment, fenced and indented code blocks with light syntax
// colouring and a copy button, rules, and TeX math shown as source in a math style (no KaTeX: the page has no
// dependencies). It builds DOM nodes and sets text with textContent, never innerHTML, so model output can't inject
// HTML. Unclosed fences render as code while a reply streams in.
//
// It is browser code inlined into chat-page.ts, kept as String.raw so regex backslashes stay as written. Inside
// it, never use a backtick or a dollar sign followed by a brace: both would end or interpolate the String.raw.
export const markdownScript = String.raw`
const renderMarkdown = (() => {
  const BT = String.fromCharCode(96);
  const node = (tag, cls, text) => {
    const n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  };
  const safeUrl = (raw) => {
    try {
      const url = new URL(raw, location.href);
      return ["http:", "https:", "mailto:"].includes(url.protocol) ? url.href : null;
    } catch { return null; }
  };
  const link = (href, parent, label) => {
    const url = safeUrl(href);
    const a = node(url ? "a" : "span");
    if (url) { a.href = url; a.target = "_blank"; a.rel = "noopener noreferrer"; }
    if (typeof label === "string") inline(label, a); else a.textContent = href;
    parent.append(a);
  };
  const isWord = (c) => !!c && /[\p{L}\p{N}]/u.test(c);

  function inline(text, parent) {
    let i = 0, buf = "";
    const flush = () => { if (buf) { parent.append(buf); buf = ""; } };
    while (i < text.length) {
      const c = text[i], rest = text.slice(i);
      if (c === "$" && text[i + 1] !== "$" && text[i + 1] && !/\s/.test(text[i + 1])) {
        const m = /^\$((?:\\.|[^$\\\n])+?)\$(?!\d)/.exec(rest);
        if (m && !/\s$/.test(m[1])) { flush(); parent.append(node("span", "math", m[1])); i += m[0].length; continue; }
      }
      if (c === "\\" && /^\\[\\!"#%&'()*+,\-./:;<=>?@\[\]^_{|}~]/.test(rest)) { buf += text[i + 1]; i += 2; continue; }
      if (c === "\n") { flush(); parent.append(node("br")); i++; continue; }
      if (c === BT) {
        let n = 1; while (text[i + n] === BT) n++;
        const end = text.indexOf(BT.repeat(n), i + n);
        if (end > i) {
          flush();
          let code = text.slice(i + n, end);
          if (/^ .*[^ ].* $/.test(code)) code = code.slice(1, -1);
          parent.append(node("code", null, code));
          i = end + n; continue;
        }
        buf += BT.repeat(n); i += n; continue;
      }
      if (c === "!" && text[i + 1] === "[") {
        // Images can't load under the page's CSP, so show them as a link to the image.
        const m = /^!\[([^\]]*)\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/.exec(rest);
        if (m) { flush(); link(m[2], parent, m[1] || m[2]); i += m[0].length; continue; }
      }
      if (c === "[") {
        const m = /^\[((?:[^\[\]]|\[[^\]]*\])*)\]\(<?([^)\s>]+)>?(?:\s+"[^"]*")?\)/.exec(rest);
        if (m) { flush(); link(m[2], parent, m[1]); i += m[0].length; continue; }
      }
      if (c === "<") {
        const m = /^<((?:https?:\/\/|mailto:)[^\s>]+)>/.exec(rest);
        if (m) { flush(); link(m[1], parent); i += m[0].length; continue; }
      }
      if ((c === "h" || c === "w") && !isWord(text[i - 1])) {
        const m = /^(?:https?:\/\/|www\.)[^\s<]*[^\s<.,:;"')\]*_~?!]/.exec(rest);
        if (m) { flush(); link(m[0].startsWith("www.") ? "https://" + m[0] : m[0], parent); parent.lastChild.textContent = m[0]; i += m[0].length; continue; }
      }
      if (c === "*" || c === "_" || c === "~") {
        let n = 1; while (text[i + n] === c && n < 3) n++;
        if (c === "~" && n < 2) { buf += c; i++; continue; }
        const open = text[i + n];
        const leftFlanking = open && !/\s/.test(open);
        const intraword = c === "_" && isWord(text[i - 1]);
        if (leftFlanking && !intraword) {
          const delim = c.repeat(n);
          let end = i + n;
          for (;;) {
            end = text.indexOf(delim, end);
            if (end < 0) break;
            const before = text[end - 1], after = text[end + n];
            if (!/\s/.test(before) && after !== c && !(c === "_" && isWord(after))) break;
            end += 1;
          }
          if (end > i + n) {
            flush();
            let el;
            if (c === "~") el = node("del");
            else if (n === 3) { el = node("strong"); const em = node("em"); el.append(em); inline(text.slice(i + n, end), em); }
            else el = node(n === 2 ? "strong" : "em");
            if (!(c !== "~" && n === 3)) inline(text.slice(i + n, end), el);
            parent.append(el);
            i = end + n; continue;
          }
        }
        buf += c.repeat(n); i += n; continue;
      }
      buf += c; i++;
    }
    flush();
  }

  const FENCE = /^ {0,3}(\x60{3,}|~{3,})\s*([^\s\x60]*)[^\x60]*$/;
  const HEADING = /^ {0,3}(#{1,6})(?:\s+(.*?))?(?:\s+#+)?\s*$/;
  const RULE = /^ {0,3}([-*_])(?:\s*\1){2,}\s*$/;
  const QUOTE = /^ {0,3}> ?/;
  const ITEM = /^( {0,12})([-*+]|\d{1,9}[.)])(?:[ \t]+(.*))?$/;
  const DELIM = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
  const indentOf = (line) => line.match(/^ */)[0].length;
  const startsBlock = (line, next) =>
    FENCE.test(line) || /^ {0,3}\$\$/.test(line) || HEADING.test(line) || RULE.test(line) || QUOTE.test(line) || ITEM.test(line) ||
    (line.includes("|") && next !== undefined && DELIM.test(next) && next.includes("-"));

  function cells(row) {
    let s = row.trim();
    if (s.startsWith("|")) s = s.slice(1);
    if (s.endsWith("|") && !s.endsWith("\\|")) s = s.slice(0, -1);
    const out = []; let cur = "", inCode = false;
    for (let k = 0; k < s.length; k++) {
      const ch = s[k];
      if (ch === "\\" && s[k + 1] === "|") { cur += "|"; k++; continue; }
      if (ch === BT) inCode = !inCode;
      if (ch === "|" && !inCode) { out.push(cur.trim()); cur = ""; continue; }
      cur += ch;
    }
    out.push(cur.trim());
    return out;
  }

  const KEYWORDS = new Set(("abstract as async await break case catch class const continue def default defer del do elif else enum " +
    "except export extends false final finally fn for from func function go if impl implements import in instanceof interface " +
    "is lambda let loop match mod mut new nil none not null of or and package pass private protected pub public raise return " +
    "select self static struct super switch this throw throws trait true try type typeof undefined use var void where while with " +
    "yield echo then fi done esac local readonly SELECT FROM WHERE INSERT INTO VALUES UPDATE SET DELETE CREATE TABLE JOIN ON " +
    "AND OR NOT NULL AS ORDER BY GROUP LIMIT True False None").split(" "));
  const HASH_COMMENTS = /^(?:sh|bash|zsh|shell|console|py|python|rb|ruby|yaml|yml|toml|ini|conf|dockerfile|r|perl|pl|make|makefile|elixir|ex|nix)$/i;
  function highlight(code, lang, into) {
    const hash = HASH_COMMENTS.test(lang || "");
    const parts = [/\/\/[^\n]*|\/\*[\s\S]*?\*\/|<!--[\s\S]*?-->/.source];
    if (hash) parts.push(/#[^\n]*/.source);
    if (/^sql$/i.test(lang || "")) parts.push(/--[^\n]*/.source);
    const re = new RegExp("(" + parts.join("|") + ")|(" +
      /"(?:\\.|[^"\\\n])*"|'(?:\\.|[^'\\\n])*'|\x60(?:\\.|[^\x60\\])*\x60/.source + ")|(" +
      /\b(?:0x[\da-fA-F_]+|\d[\d_]*(?:\.\d+)?(?:e[+-]?\d+)?)\b/.source + ")|(" +
      /[A-Za-z_][\w$]*/.source + ")", "g");
    let last = 0, m;
    const push = (text, cls) => { if (text) into.append(cls ? node("span", cls, text) : text); };
    while ((m = re.exec(code))) {
      push(code.slice(last, m.index));
      if (m[1]) push(m[1], "tok-comment");
      else if (m[2]) push(m[2], "tok-string");
      else if (m[3]) push(m[3], "tok-number");
      else if (KEYWORDS.has(m[4])) push(m[4], "tok-keyword");
      else if (code[re.lastIndex] === "(") push(m[4], "tok-call");
      else push(m[4]);
      last = re.lastIndex;
    }
    push(code.slice(last));
  }

  function codeBlock(code, lang, parent) {
    const box = node("div", "codeblock");
    const head = node("div", "codehead");
    head.append(node("span", null, lang || "text"));
    const copy = node("button", null, "Copy");
    copy.type = "button";
    copy.addEventListener("click", async () => {
      try { await navigator.clipboard.writeText(code); copy.textContent = "Copied"; }
      catch { copy.textContent = "Copy failed"; }
      setTimeout(() => { copy.textContent = "Copy"; }, 1500);
    });
    head.append(copy);
    const pre = node("pre"), codeEl = node("code");
    if (code.length < 20000) highlight(code, lang, codeEl); else codeEl.textContent = code;
    pre.append(codeEl);
    box.append(head, pre);
    parent.append(box);
  }

  function list(lines, start, parent) {
    const first = lines[start].match(ITEM);
    const base = first[1].length;
    const ordered = /\d/.test(first[2]);
    const el = node(ordered ? "ol" : "ul");
    if (ordered && parseInt(first[2], 10) !== 1) el.start = parseInt(first[2], 10);
    const items = [];
    let i = start, loose = false;
    while (i < lines.length) {
      const line = lines[i];
      const m = line.match(ITEM);
      if (m && m[1].length === base && /\d/.test(m[2]) === ordered) {
        items.push({ lines: [m[3] || ""], offset: m[1].length + m[2].length + 1 });
        i++; continue;
      }
      if (!line.trim()) {
        let j = i + 1; while (j < lines.length && !lines[j].trim()) j++;
        if (j >= lines.length) break;
        const next = lines[j], nm = next.match(ITEM);
        const sameList = nm && nm[1].length === base && /\d/.test(nm[2]) === ordered;
        if (sameList || indentOf(next) > base) { loose = true; items[items.length - 1].lines.push(""); i++; continue; }
        break;
      }
      const item = items[items.length - 1];
      if (indentOf(line) > base) { item.lines.push(line.slice(Math.min(indentOf(line), item.offset))); i++; continue; }
      const prev = item.lines[item.lines.length - 1];
      if (prev && prev.trim() && !startsBlock(line, lines[i + 1])) { item.lines.push(line.trim()); i++; continue; }
      break;
    }
    if (loose) el.classList.add("loose");
    for (const item of items) {
      const li = node("li");
      const task = /^\[([ xX])\]\s+/.exec(item.lines[0]);
      if (task) {
        li.className = "task";
        const box = node("input"); box.type = "checkbox"; box.disabled = true; box.checked = task[1] !== " ";
        li.append(box);
        item.lines[0] = item.lines[0].slice(task[0].length);
      }
      blocks(item.lines, li);
      el.append(li);
    }
    parent.append(el);
    return i;
  }

  function blocks(lines, parent) {
    let i = 0;
    while (i < lines.length) {
      const line = lines[i];
      if (!line.trim()) { i++; continue; }
      let m;
      if ((m = line.match(FENCE))) {
        const fence = m[1], indent = indentOf(line), body = [];
        i++;
        while (i < lines.length && !(lines[i].trim().startsWith(fence[0].repeat(fence.length)) && /^\s*(\x60+|~+)\s*$/.test(lines[i]))) {
          body.push(lines[i].slice(Math.min(indent, indentOf(lines[i])))); i++;
        }
        i++;
        codeBlock(body.join("\n"), m[2], parent);
        continue;
      }
      if (/^ {0,3}\$\$/.test(line)) {
        const body = [line.trim().slice(2)];
        let closed = body[0].endsWith("$$") && body[0].length >= 2;
        if (closed) body[0] = body[0].slice(0, -2);
        i++;
        while (!closed && i < lines.length) {
          const l = lines[i]; i++;
          if (l.trim().endsWith("$$")) { body.push(l.trim().slice(0, -2)); closed = true; } else body.push(l);
        }
        parent.append(node("div", "math-block", body.join("\n").trim()));
        continue;
      }
      if ((m = line.match(HEADING))) {
        const h = node("h" + m[1].length); inline(m[2] || "", h); parent.append(h); i++; continue;
      }
      if (RULE.test(line)) { parent.append(node("hr")); i++; continue; }
      if (QUOTE.test(line)) {
        const body = [];
        while (i < lines.length && lines[i].trim() && (QUOTE.test(lines[i]) || body.length)) {
          if (!QUOTE.test(lines[i]) && startsBlock(lines[i], lines[i + 1])) break;
          body.push(lines[i].replace(QUOTE, "")); i++;
        }
        const q = node("blockquote"); blocks(body, q); parent.append(q); continue;
      }
      if (line.includes("|") && i + 1 < lines.length && DELIM.test(lines[i + 1]) && lines[i + 1].includes("-")) {
        const head = cells(line);
        const align = cells(lines[i + 1]).map((d) => d.startsWith(":") && d.endsWith(":") ? "center" : d.endsWith(":") ? "right" : d.startsWith(":") ? "left" : "");
        const wrap = node("div", "table-wrap"), table = node("table"), thead = node("thead"), tbody = node("tbody");
        const row = (values, tag, into) => {
          const tr = node("tr");
          head.forEach((_, k) => { const cell = node(tag); if (align[k]) cell.style.textAlign = align[k]; inline(values[k] || "", cell); tr.append(cell); });
          into.append(tr);
        };
        row(head, "th", thead);
        i += 2;
        while (i < lines.length && lines[i].trim() && lines[i].includes("|")) { row(cells(lines[i]), "td", tbody); i++; }
        table.append(thead);
        if (tbody.children.length) table.append(tbody);
        wrap.append(table); parent.append(wrap);
        continue;
      }
      if (ITEM.test(line) && (line.match(ITEM)[3] || !/\d/.test(line.match(ITEM)[2]))) { i = list(lines, i, parent); continue; }
      if (indentOf(line) >= 4) {
        const body = [];
        while (i < lines.length && (indentOf(lines[i]) >= 4 || !lines[i].trim())) { body.push(lines[i].slice(4)); i++; }
        while (body.length && !body[body.length - 1].trim()) body.pop();
        codeBlock(body.join("\n"), "", parent);
        continue;
      }
      const para = [line.trim()];
      i++;
      while (i < lines.length && lines[i].trim() && !startsBlock(lines[i], lines[i + 1])) { para.push(lines[i].trim()); i++; }
      const p = node("p"); inline(para.join("\n"), p); parent.append(p);
    }
  }

  return (target, text) => {
    const frag = document.createDocumentFragment();
    blocks(String(text).replace(/\r\n?/g, "\n").replace(/\t/g, "    ").split("\n"), frag);
    target.replaceChildren(frag);
  };
})();
`;
