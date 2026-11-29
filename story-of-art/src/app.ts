import { chapters } from "./data/chapters";
import {
  allParts,
  boundaryText,
  chapterText,
  comparisonText,
  glossaryText,
  museumText,
  partText,
  siteText,
  workText,
} from "./i18n/copy";
import { readLang, writeLang, type Lang } from "./i18n/locale";
import { glosses, ui } from "./i18n/ui";
import { getImageCredit, imageSrc } from "./lib/images";

let lang: Lang = "zh";

type Route =
  | { name: "home" }
  | { name: "part"; id: number }
  | { name: "read"; id: string }
  | { name: "derive" };

function parseRoute(): Route {
  const hash = location.hash.replace(/^#\/?/, "");
  if (!hash || hash === "home") return { name: "home" };
  if (hash === "derive") return { name: "derive" };
  if (hash.startsWith("part/")) {
    const id = Number(hash.slice(5));
    if (id >= 1 && id <= 4) return { name: "part", id };
  }
  if (hash.startsWith("read/")) return { name: "read", id: hash.slice(5) };
  return { name: "home" };
}

function chapterAccession(id: string) {
  const copy = ui[lang];
  if (id === "intro") return copy.introAccession;
  return `READ · ${id.replace("c", "").padStart(2, "0")}`;
}

function chapterListLabel(id: string, title: string) {
  const copy = ui[lang];
  if (id === "intro") return copy.introLabel;
  const num = id.replace("c", "");
  return `${num}. ${title}`;
}

function topbar(route: Route) {
  const copy = ui[lang];
  const home = route.name === "home" || route.name === "part" || route.name === "read";
  const derive = route.name === "derive";
  return `<header class="topbar">
    <a class="brand" href="#home">${siteText(lang).title}</a>
    <nav class="topnav">
      <a class="${home ? "active" : ""}" href="#home">${copy.home}</a>
      <a class="${derive ? "active" : ""}" href="#derive">${copy.derive}</a>
      <span class="lang">
        <button type="button" data-lang="zh" class="${lang === "zh" ? "active" : ""}" aria-pressed="${lang === "zh"}">CN</button>
        <button type="button" data-lang="en" class="${lang === "en" ? "active" : ""}" aria-pressed="${lang === "en"}">EN</button>
      </span>
    </nav>
  </header>`;
}

function oneLine(id: string) {
  const chapter = chapterText(id, lang);
  if (chapter.teaser) return chapter.teaser;
  const sentence = chapter.paragraphs[0] ?? "";
  if (lang === "zh") {
    return sentence.length > 36 ? `${sentence.slice(0, 36)}…` : sentence;
  }
  const limit = 84;
  if (sentence.length <= limit) return sentence;
  const slice = sentence.slice(0, limit);
  const space = slice.lastIndexOf(" ");
  const end = space > 48 ? space : limit;
  return `${sentence.slice(0, end).replace(/[\s,;:]+$/u, "")}…`;
}

function escapeHtml(text: string) {
  return text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

function isWordChar(char: string) {
  return /[A-Za-z0-9]/.test(char);
}

function replacePlainOnce(html: string, term: string, replacement: string, wholeWord: boolean) {
  let from = 0;
  while (from < html.length) {
    const idx = html.indexOf(term, from);
    if (idx < 0) return html;
    const before = html.slice(0, idx);
    if (before.lastIndexOf("<") > before.lastIndexOf(">")) {
      from = idx + term.length;
      continue;
    }
    if (wholeWord) {
      const prev = idx > 0 ? html[idx - 1] : "";
      const next = html[idx + term.length] ?? "";
      if (isWordChar(prev) || isWordChar(next)) {
        from = idx + term.length;
        continue;
      }
    }
    return html.slice(0, idx) + replacement + html.slice(idx + term.length);
  }
  return html;
}

function annotate(html: string, seen: Set<string>) {
  let next = html;
  const ordered = [...glosses[lang]].sort((a, b) => b[0].length - a[0].length);
  for (const [term, note] of ordered) {
    if (seen.has(term) || !next.includes(term)) continue;
    const safeNote = escapeHtml(note).replace(/"/g, "&quot;");
    const button = `<button type="button" class="term" data-note="${safeNote}" aria-expanded="false">${term}</button>`;
    const replaced = replacePlainOnce(next, term, button, lang === "en");
    if (replaced === next) continue;
    next = replaced;
    seen.add(term);
  }
  return next;
}

function bindTerms(root: HTMLElement) {
  const buttons = [...root.querySelectorAll<HTMLButtonElement>("button.term")];
  const close = (button: HTMLButtonElement) => {
    button.setAttribute("aria-expanded", "false");
    const note = button.nextElementSibling;
    if (note?.classList.contains("gloss")) note.remove();
  };
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const open = button.getAttribute("aria-expanded") === "true";
      for (const other of buttons) {
        if (other !== button) close(other);
      }
      if (open) {
        close(button);
        return;
      }
      const note = document.createElement("span");
      note.className = "gloss";
      const wrap = lang === "en" ? ["(", ")"] : ["（", "）"];
      note.textContent = `${wrap[0]}${button.dataset.note ?? ""}${wrap[1]}`;
      button.after(note);
      button.setAttribute("aria-expanded", "true");
    });
  }
}

function withMarks(text: string, marks: string[] = [], seen?: Set<string>) {
  let html = escapeHtml(text);
  for (const mark of marks) {
    if (!mark) continue;
    const safe = escapeHtml(mark);
    html = html.split(safe).join(`<strong class="key">${safe}</strong>`);
  }
  return seen ? annotate(html, seen) : html;
}

function usefulCreditText(value: string | undefined): string | null {
  if (!value) return null;
  const text = value.replace(/\s+/g, " ").trim();
  if (!text || text === ui.zh.unspecified || text === ui.en.unspecified) return null;
  if (/^unknown(\s+(author|artist))+$/i.test(text)) return null;
  return text;
}

function localizeNote(note: string | undefined) {
  if (!note) return note;
  if (lang === "en" && note === ui.zh.useNote) return ui.en.useNote;
  return note;
}

function workCard(id: string, seen?: Set<string>) {
  const copy = ui[lang];
  const work = workText(id, lang);
  const src = imageSrc(id);
  const credit = getImageCredit(id);
  const dims =
    credit?.width && credit?.height
      ? ` width="${credit.width}" height="${credit.height}"`
      : "";
  const img = src
    ? `<img src="${src}" alt="${work.title}"${dims} loading="lazy" />`
    : work.linkOnly
      ? `<div class="work-missing">${copy.missingImageLink}</div>`
      : `<div class="work-missing">${copy.missingImageSearch(work.title)}</div>`;
  const source = credit?.commonsPage
    ? `<a href="${credit.commonsPage}" target="_blank" rel="noopener">${copy.source}</a>`
    : "";
  const creditBits = [
    usefulCreditText(credit?.artist),
    usefulCreditText(credit?.credit),
    usefulCreditText(localizeNote(credit?.useNote)),
    usefulCreditText(credit?.license),
  ]
    .filter((part): part is string => Boolean(part))
    .map((part) => escapeHtml(part));
  const creditLine =
    creditBits.length || source
      ? `<p class="work-credit">${creditBits.join(" · ")}${creditBits.length && source ? " · " : ""}${source}</p>`
      : "";
  const prose = [work.context, work.style, work.inBook].filter(
    (part): part is string => Boolean(part),
  );
  return `<figure class="inline-work" id="work-${id}">
    ${img}
    <figcaption>
      <span class="work-kicker">${copy.work}</span>
      <span class="work-title">${work.title}</span>
      <span class="work-meta">${work.artist} · ${work.year} · ${work.place}</span>
      ${prose.map((part) => `<p>${withMarks(part, [], seen)}</p>`).join("")}
      ${creditLine}
    </figcaption>
  </figure>`;
}

function chapterNav(currentId: string) {
  const copy = ui[lang];
  const index = chapters.findIndex((c) => c.id === currentId);
  const prev = index > 0 ? chapters[index - 1] : null;
  const next = index < chapters.length - 1 ? chapters[index + 1] : null;
  const prevTitle = prev ? chapterText(prev.id, lang).title : "";
  const nextTitle = next ? chapterText(next.id, lang).title : "";
  return `<nav class="chapter-nav">
    ${prev ? `<a href="#read/${prev.id}">${copy.prev}：${prevTitle}</a>` : "<span></span>"}
    ${next ? `<a href="#read/${next.id}">${copy.next}：${nextTitle}</a>` : "<span></span>"}
  </nav>`;
}

function renderHome() {
  const copy = ui[lang];
  const site = siteText(lang);
  const thread = allParts(lang)
    .map((part, index) => {
      const start =
        index === 0
          ? `<a class="thread-start" href="#read/intro">${copy.startIntro}</a>`
          : "";
      return `<li>
        <a class="thread-link" href="#part/${part.id}">
          <span class="thread-name">${part.title}</span>
          <span class="thread-range">${part.subtitle}</span>
        </a>
        ${start}
      </li>`;
    })
    .join("");

  return `<div class="page-home">
    <p class="book-kicker">${copy.kicker}</p>
    <h1>${site.bookTitle}</h1>
    <ol class="thread">${thread}</ol>
  </div>`;
}

function renderPart(partId: number) {
  const copy = ui[lang];
  const part = partText(partId, lang);
  if (!part) return renderHome();

  const rows = part.chapters
    .map((id) => {
      const ch = chapterText(id, lang);
      return `<li>
        <a class="toc-row" href="#read/${id}">
          <span class="toc-name">${chapterListLabel(id, ch.title)}</span>
          <span class="toc-line">${oneLine(id)}</span>
        </a>
      </li>`;
    })
    .join("");

  return `<article class="sheet">
    <p class="crumb"><a href="#home">${copy.contents}</a></p>
    <header class="sheet-head">
      <p class="book-kicker">${copy.partKicker(partId, part.subtitle)}</p>
      <h1>${part.title}</h1>
      <p class="deck">${part.blurb}</p>
    </header>
    <ol class="toc">${rows}</ol>
  </article>`;
}

function renderMissing(id: string) {
  const copy = ui[lang];
  const label = id ? escapeHtml(id) : copy.missingEmpty;
  return `<article class="sheet">
    <p class="crumb"><a href="#home">${copy.contents}</a></p>
    <header class="sheet-head">
      <p class="book-kicker">READ</p>
      <h1>${copy.missingTitle}</h1>
    </header>
    <p class="deck">${copy.missingDeck(label)}</p>
  </article>`;
}

function renderChapter(id: string) {
  const copy = ui[lang];
  const chapter = chapterText(id, lang);
  const part = partText(chapter.part, lang);
  const marks = chapter.marks ?? [];
  const inserts = new Map<number, string[]>();
  for (const insert of chapter.inserts ?? []) {
    inserts.set(insert.at, insert.workIds);
  }
  const used = new Set<string>();
  const seen = new Set<string>();
  const body: string[] = [];
  chapter.paragraphs.forEach((paragraph, index) => {
    body.push(`<p>${withMarks(paragraph, marks, seen)}</p>`);
    for (const workId of inserts.get(index) ?? []) {
      used.add(workId);
      body.push(workCard(workId, seen));
    }
  });
  const leftover = chapter.inserts?.length
    ? chapter.workIds.filter((workId) => !used.has(workId))
    : chapter.workIds;
  for (const workId of leftover) body.push(workCard(workId, seen));
  body.push(`<p>${withMarks(chapter.hinge, marks, seen)}</p>`);

  const aside = [
    chapter.prior && `<p>${withMarks(chapter.prior, [], seen)}</p>`,
    chapter.conflict && `<p>${withMarks(chapter.conflict, [], seen)}</p>`,
    chapter.revision && `<p class="point">${withMarks(chapter.revision, [], seen)}</p>`,
    `<p>${withMarks(chapter.exercise, [], seen)}</p>`,
  ]
    .filter(Boolean)
    .join("");

  const moreLooking = chapter.workIds
    .map((workId) => {
      const work = workText(workId, lang);
      const credit = getImageCredit(workId);
      const q = encodeURIComponent(work.query ?? work.title);
      const arts = `https://artsandculture.google.com/search?q=${q}`;
      const wiki = `https://www.wikiart.org/en/search/${q}`;
      const commons = credit?.commonsPage
        ? `<a href="${credit.commonsPage}" target="_blank" rel="noopener">${copy.source}</a>`
        : "";
      return `<li>
        <span>${escapeHtml(work.title)}</span>
        <a href="${arts}" target="_blank" rel="noopener">Google Arts</a>
        <a href="${wiki}" target="_blank" rel="noopener">WikiArt</a>
        ${commons}
      </li>`;
    })
    .join("");

  return `<article class="sheet sheet-chapter">
    <p class="crumb"><a href="#home">${copy.contents}</a> / <a href="#part/${chapter.part}">${part?.title ?? ""}</a></p>
    <header class="sheet-head">
      <p class="book-kicker">${chapterAccession(id)} · ${chapter.when}</p>
      <h1>${chapter.title}</h1>
    </header>
    <div class="essay">${body.join("")}</div>
    <section class="afterword">
      <h2>${copy.afterword}</h2>
      ${aside}
      <h2>${copy.keepLooking}</h2>
      <ul class="more-looking">${moreLooking}</ul>
    </section>
    ${chapterNav(id)}
  </article>`;
}

function chapterForWork(workId: string) {
  return chapters.find((ch) => ch.workIds.includes(workId))?.id ?? "intro";
}

function renderDerive() {
  const copy = ui[lang];
  const pairs = comparisonText(lang)
    .map(
      (c) => `<article class="pair-card">
      <h3>${c.title}</h3>
      <p>${c.prompt}</p>
      <div class="pair-links">
        <a href="#read/${chapterForWork(c.a)}">${copy.seeWork} ${workText(c.a, lang).title}</a>
        <a href="#read/${chapterForWork(c.b)}">${copy.seeWork} ${workText(c.b, lang).title}</a>
      </div>
    </article>`,
    )
    .join("");

  const terms = glossaryText(lang)
    .map((g) => `<dt>${g.term}</dt><dd>${g.def}</dd>`)
    .join("");

  return `<article class="sheet">
      <h1>${copy.derive}</h1>
      <section class="block"><h2>${copy.compareHeading}</h2><div class="pair-grid">${pairs}</div></section>
      <section class="block"><h2>${copy.glossaryHeading}</h2><dl class="glossary">${terms}</dl></section>
      <section class="block"><h2>${copy.boundariesHeading}</h2><ul>${boundaryText(lang).map((b) => `<li>${b}</li>`).join("")}</ul></section>
      <section class="block"><h2>${copy.keepLooking}</h2><ul class="museum-list">${museumText(lang).map((m) => `<li><a href="${m.url}" target="_blank" rel="noopener">${m.name}</a></li>`).join("")}</ul></section>
  </article>`;
}

function applyDocument(title: string) {
  const site = siteText(lang);
  document.title = title;
  document.documentElement.lang = lang === "en" ? "en" : "zh-CN";
  const desc = document.querySelector<HTMLMetaElement>('meta[name="description"]');
  if (desc) desc.content = site.description;
}

function bindLang(root: HTMLElement) {
  for (const button of root.querySelectorAll<HTMLButtonElement>("[data-lang]")) {
    button.addEventListener("click", () => {
      const next = button.dataset.lang === "en" ? "en" : "zh";
      if (next === lang) return;
      writeLang(next);
      render();
    });
  }
}

export function render() {
  lang = readLang();
  const route = parseRoute();
  const app = document.querySelector<HTMLElement>("#app");
  if (!app) return;
  const site = siteText(lang);
  const copy = ui[lang];

  let body = "";
  if (route.name === "read") {
    try {
      chapterText(route.id, lang);
      body = renderChapter(route.id);
      applyDocument(`${chapterText(route.id, lang).title} · ${copy.bookTitleSuffix}`);
    } catch {
      body = renderMissing(route.id);
      applyDocument(`${copy.missingTitle} · ${site.title}`);
    }
  } else if (route.name === "part") {
    body = renderPart(route.id);
    applyDocument(`${copy.partKicker(route.id, partText(route.id, lang)?.subtitle ?? "")} · ${site.title}`);
  } else if (route.name === "derive") {
    body = renderDerive();
    applyDocument(`${copy.deriveTitle} · ${site.title}`);
  } else {
    body = renderHome();
    applyDocument(site.title);
  }

  app.className = "app";
  app.innerHTML = `${topbar(route)}${body}`;
  bindLang(app);
  bindTerms(app);
  scrollToStart();
}

function scrollToStart() {
  const go = () => {
    window.scrollTo(0, 0);
    document.documentElement.scrollTop = 0;
    document.body.scrollTop = 0;
  };
  go();
  requestAnimationFrame(go);
}
