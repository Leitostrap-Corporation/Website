/* =========================================================
   Leitostrap — build.js
   Generates every page of the site (header + footer shared).
   Run:  node build.js
   ========================================================= */

const fs = require("fs");
const path = require("path");

/* ---------------------------------------------------------
   Links — replace with your real URLs
   --------------------------------------------------------- */
const LINKS = {
  download: "https://github.com/Leitostrap-Corporation/Leitostrap/releases/latest/download/Leitostrap.exe",
  discord: "https://discord.gg/s6fmYDYRGS",
  github: "https://github.com/Leitostrap-Corporation",
  injectorRepo: "https://github.com/Leitostrap-Corporation/Leitostrap",
  youtube: "https://www.youtube.com/@leitostrap",
  version: "V8.0.0",
  date: "December 2026",
};

/* ---------------------------------------------------------
   Supabase — Reviews (feedbacks) + Community FFlags (fflags)
   Reads the Netlify env vars when present, falling back to the
   project defaults. Only the publishable key ever reaches the
   browser — never put the sb_secret_ key in this file.
   --------------------------------------------------------- */
const SUPABASE_URL =
  process.env.SUPABASE_URL || "https://docxipyxjnccykwaxqxu.supabase.co";
const SUPABASE_KEY =
  process.env.SUPABASE_ANON_KEY || "sb_publishable_bUmXZdsOwvdXtSxF_A69mQ_xPpp2sRR";

/* Busted on every build so browsers never keep an old main.js */
const BUILD_ID = Date.now().toString(36);

/* ---------------------------------------------------------
   Icons
   --------------------------------------------------------- */
const iconPaths = {};
for (const name of ["discord", "github", "youtube", "apple", "linux", "virustotal"]) {
  const svg = fs.readFileSync(path.join(__dirname, "assets", "icons", name + ".svg"), "utf8");
  iconPaths[name] = svg.match(/ d="([^"]+)"/)[1];
}

const socialSvg = (name) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + iconPaths[name] + '"/></svg>';

/* Full-colour OS logos for the Download buttons (Windows / Linux / macOS) */
const osButtonSvg = (name) =>
  fs.readFileSync(path.join(__dirname, "assets", "icons", "os", name + ".svg"), "utf8").trim();

const brandSvg = (name) =>
  '<svg class="brand-ico" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' +
  iconPaths[name] +
  '"/></svg>';

const WINDOWS_PATH =
  '<rect x="3" y="4" width="8" height="7.2" rx="1.2"/><rect x="13" y="3" width="8" height="8.2" rx="1.2"/>' +
  '<rect x="3" y="12.8" width="8" height="8.2" rx="1.2"/><rect x="13" y="12.8" width="8" height="8.2" rx="1.2"/>';

const osSvg = (name) =>
  '<svg viewBox="0 0 24 24" aria-hidden="true">' +
  (name === "windows" ? WINDOWS_PATH : '<path d="' + iconPaths[name] + '"/>') +
  "</svg>";

/* Tux silhouette used in the hero's platform row — painted white via CSS */
const LINUX_SVG =
  '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M12.504 0c-.155 0-.315.008-.48.021-4.226.333-3.105 4.807-3.17 6.298-.076 1.092-.3 1.953-1.05 3.02-.885 1.051-2.127 2.75-2.716 4.521-.278.832-.41 1.684-.287 2.489a.424.424 0 00-.11.135c-.26.268-.45.6-.663.839-.199.199-.485.267-.797.4-.313.136-.658.269-.864.68-.09.189-.136.394-.132.602 0 .199.027.4.055.536.058.399.116.728.04.97-.249.68-.28 1.145-.106 1.484.174.334.535.47.94.601.81.2 1.91.135 2.774.6.926.466 1.866.67 2.616.47.526-.116.97-.464 1.208-.946.587-.003 1.23-.269 2.26-.334.699-.058 1.574.267 2.577.2.025.134.063.198.114.333l.003.003c.391.778 1.113 1.132 1.884 1.071.771-.06 1.592-.536 2.257-1.306.631-.765 1.683-1.084 2.378-1.503.348-.199.629-.469.649-.853.023-.4-.2-.811-.714-1.376v-.097l-.003-.003c-.17-.2-.25-.535-.338-.926-.085-.401-.182-.786-.492-1.046h-.003c-.059-.054-.123-.067-.188-.135a.357.357 0 00-.19-.064c.431-1.278.264-2.55-.173-3.694-.533-1.41-1.465-2.638-2.175-3.483-.796-1.005-1.576-1.957-1.56-3.368.026-2.152.236-6.133-3.544-6.139zm.529 3.405h.013c.213 0 .396.062.584.198.19.135.33.332.438.533.105.259.158.459.166.724 0-.02.006-.04.006-.06v.105a.086.086 0 01-.004-.021l-.004-.024a1.807 1.807 0 01-.15.706.953.953 0 01-.213.335.71.71 0 00-.088-.042c-.104-.045-.198-.064-.284-.133a1.312 1.312 0 00-.22-.066c.05-.06.146-.133.183-.198.053-.128.082-.264.088-.402v-.02a1.21 1.21 0 00-.061-.4c-.045-.134-.101-.2-.183-.333-.084-.066-.167-.132-.267-.132h-.016c-.093 0-.176.03-.262.132a.8.8 0 00-.205.334 1.18 1.18 0 00-.09.4v.019c.002.089.008.179.02.267-.193-.067-.438-.135-.607-.202a1.635 1.635 0 01-.018-.2v-.02a1.772 1.772 0 01.15-.768c.082-.22.232-.406.43-.533a.985.985 0 01.594-.2zm-2.962.059h.036c.142 0 .27.048.399.135.146.129.264.288.344.465.09.199.14.4.153.667v.004c.007.134.006.2-.002.266v.08c-.03.007-.056.018-.083.024-.152.055-.274.135-.393.2.012-.09.013-.18.003-.267v-.015c-.012-.133-.04-.2-.082-.333a.613.613 0 00-.166-.267.248.248 0 00-.183-.064h-.021c-.071.006-.13.04-.186.132a.552.552 0 00-.12.27.944.944 0 00-.023.33v.015c.012.135.037.2.08.334.046.134.098.2.166.268.01.009.02.018.034.024-.07.057-.117.07-.176.136a.304.304 0 01-.131.068 2.62 2.62 0 01-.275-.402 1.772 1.772 0 01-.155-.667 1.759 1.759 0 01.08-.668 1.43 1.43 0 01.283-.535c.128-.133.26-.2.418-.2zm1.37 1.706c.332 0 .733.065 1.216.399.293.2.523.269 1.052.468h.003c.255.136.405.266.478.399v-.131a.571.571 0 01.016.47c-.123.31-.516.643-1.063.842v.002c-.268.135-.501.333-.775.465-.276.135-.588.292-1.012.267a1.139 1.139 0 01-.448-.067 3.566 3.566 0 01-.322-.198c-.195-.135-.363-.332-.612-.465v-.005h-.005c-.4-.246-.616-.512-.686-.71-.07-.268-.005-.47.193-.6.224-.135.38-.271.483-.336.104-.074.143-.102.176-.131h.002v-.003c.169-.202.436-.47.839-.601.139-.036.294-.065.466-.065zm2.8 2.142c.358 1.417 1.196 3.475 1.735 4.473.286.534.855 1.659 1.102 3.024.156-.005.33.018.513.064.646-1.671-.546-3.467-1.089-3.966-.22-.2-.232-.335-.123-.335.59.534 1.365 1.572 1.646 2.757.13.535.16 1.104.021 1.67.067.028.135.06.205.067 1.032.534 1.413.938 1.23 1.537v-.043c-.06-.003-.12 0-.18 0h-.016c.151-.467-.182-.825-1.065-1.224-.915-.4-1.646-.336-1.77.465-.008.043-.013.066-.018.135-.068.023-.139.053-.209.064-.43.268-.662.669-.793 1.187-.13.533-.17 1.156-.205 1.869v.003c-.02.334-.17.838-.319 1.35-1.5 1.072-3.58 1.538-5.348.334a2.645 2.645 0 00-.402-.533 1.45 1.45 0 00-.275-.333c.182 0 .338-.03.465-.067a.615.615 0 00.314-.334c.108-.267 0-.697-.345-1.163-.345-.467-.931-.995-1.788-1.521-.63-.4-.986-.87-1.15-1.396-.165-.534-.143-1.085-.015-1.645.245-1.07.873-2.11 1.274-2.763.107-.065.037.135-.408.974-.396.751-1.14 2.497-.122 3.854a8.123 8.123 0 01.647-2.876c.564-1.278 1.743-3.504 1.836-5.268.048.036.217.135.289.202.218.133.38.333.59.465.21.201.477.335.876.335.039.003.075.006.11.006.412 0 .73-.134.997-.268.29-.134.52-.334.74-.4h.005c.467-.135.835-.402 1.044-.7zm2.185 8.958c.037.6.343 1.245.882 1.377.588.134 1.434-.333 1.791-.765l.211-.01c.315-.007.577.01.847.268l.003.003c.208.199.305.53.391.876.085.4.154.78.409 1.066.486.527.645.906.636 1.14l.003-.007v.018l-.003-.012c-.015.262-.185.396-.498.595-.63.401-1.746.712-2.457 1.57-.618.737-1.37 1.14-2.036 1.191-.664.053-1.237-.2-1.574-.898l-.005-.003c-.21-.4-.12-1.025.056-1.69.176-.668.428-1.344.463-1.897.037-.714.076-1.335.195-1.814.12-.465.308-.797.641-.984l.045-.022zm-10.814.049h.01c.053 0 .105.005.157.014.376.055.706.333 1.023.752l.91 1.664.003.003c.243.533.754 1.064 1.189 1.637.434.598.77 1.131.729 1.57v.006c-.057.744-.48 1.148-1.125 1.294-.645.135-1.52.002-2.395-.464-.968-.536-2.118-.469-2.857-.602-.369-.066-.61-.2-.723-.4-.11-.2-.113-.602.123-1.23v-.004l.002-.003c.117-.334.03-.752-.027-1.118-.055-.401-.083-.71.043-.94.16-.334.396-.4.69-.533.294-.135.64-.202.915-.47h.002v-.002c.256-.268.445-.601.668-.838.19-.201.38-.336.663-.336zm7.159-9.074c-.435.201-.945.535-1.488.535-.542 0-.97-.267-1.28-.466-.154-.134-.28-.268-.373-.335-.164-.134-.144-.333-.074-.333.109.016.129.134.199.2.096.066.215.2.36.333.292.2.68.467 1.167.467.485 0 1.053-.267 1.398-.466.195-.135.445-.334.648-.467.156-.136.149-.267.279-.267.128.016.034.134-.147.332a8.097 8.097 0 01-.69.468zm-1.082-1.583V5.64c-.006-.02.013-.042.029-.05.074-.043.18-.027.26.004.063 0 .16.067.15.135-.006.049-.085.066-.135.066-.055 0-.092-.043-.141-.068-.052-.018-.146-.008-.163-.065zm-.551 0c-.02.058-.113.049-.166.066-.047.025-.086.068-.14.068-.05 0-.13-.02-.136-.068-.01-.066.088-.133.15-.133.08-.031.184-.047.259-.005.019.009.036.03.03.05v.02h.003z"/></svg>';

/* ---------------------------------------------------------
   Lucide icons — https://lucide.dev/icons/ (ISC)
   Every icon of the site comes from here, except the social
   network logos (Discord / GitHub / YouTube) and the OS logos.
   --------------------------------------------------------- */
const LUCIDE_DIR = path.join(__dirname, "assets", "icons", "lucide");
const _lucide = {};

const L = (name, extraClass) => {
  const key = name + "|" + (extraClass || "");
  if (!_lucide[key]) {
    let raw = fs.readFileSync(path.join(LUCIDE_DIR, name + ".svg"), "utf8");
    raw = raw.replace(/<!--[\s\S]*?-->\s*/g, "").trim();
    raw = raw.replace(/\s*\n\s*/g, " ").replace(/\s{2,}/g, " ");
    raw = raw.replace(
      /class="[^"]*"/,
      'class="lucide ' + (extraClass ? extraClass : "lucide-" + name) + '"'
    );
    raw = raw.replace("<svg", '<svg aria-hidden="true" focusable="false"');
    _lucide[key] = raw;
  }
  return _lucide[key];
};

const ICONS = {
  products: L("package"),
  docs: L("book-open"),
  community: L("users"),
  download: L("download"),
  image: L("image"),
  images: L("images"),
  clock: L("history"),
  book: L("book-open"),
  compass: L("compass"),
  help: L("circle-help"),
  star: L("star"),
  sliders: L("sliders-horizontal"),
  info: L("info"),
  discord:
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="' +
    iconPaths.discord +
    '"/></svg>',
};

/* ---------------------------------------------------------
   Navigation — three icon tabs centred in the bar (no
   dropdowns, no chevrons). The Guide rides with the social
   icons on the right, right before Discord.
   --------------------------------------------------------- */
const NAV_SVG = {
  products:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M5.223 2.25c-.497 0-.974.198-1.325.55l-1.3 1.298A3.75 3.75 0 0 0 7.5 9.75c.627.47 1.406.75 2.25.75.844 0 1.624-.28 2.25-.75.626.47 1.406.75 2.25.75.844 0 1.623-.28 2.25-.75a3.75 3.75 0 0 0 4.902-5.652l-1.3-1.299a1.875 1.875 0 0 0-1.325-.549H5.223Z"/><path fill-rule="evenodd" clip-rule="evenodd" d="M3 20.25v-8.755c1.42.674 3.08.673 4.5 0A5.234 5.234 0 0 0 9.75 12c.804 0 1.568-.182 2.25-.506a5.234 5.234 0 0 0 2.25.506c.804 0 1.567-.182 2.25-.506 1.42.674 3.08.675 4.5.001v8.755h.75a.75.75 0 0 1 0 1.5H2.25a.75.75 0 0 1 0-1.5H3Zm3-6a.75.75 0 0 1 .75-.75h3a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-.75.75h-3a.75.75 0 0 1-.75-.75v-3Zm8.25-.75a.75.75 0 0 0-.75.75v5.25c0 .414.336.75.75.75h3a.75.75 0 0 0 .75-.75v-5.25a.75.75 0 0 0-.75-.75h-3Z"/></svg>',
  features:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" clip-rule="evenodd" d="M9 4.5a.75.75 0 0 1 .721.544l.813 2.846a3.75 3.75 0 0 0 2.576 2.576l2.846.813a.75.75 0 0 1 0 1.442l-2.846.813a3.75 3.75 0 0 0-2.576 2.576l-.813 2.846a.75.75 0 0 1-1.442 0l-.813-2.846a3.75 3.75 0 0 0-2.576-2.576l-2.846-.813a.75.75 0 0 1 0-1.442l2.846-.813A3.75 3.75 0 0 0 7.466 7.89l.813-2.846A.75.75 0 0 1 9 4.5ZM18 1.5a.75.75 0 0 1 .728.568l.258 1.036c.236.94.97 1.674 1.91 1.91l1.036.258a.75.75 0 0 1 0 1.456l-1.036.258c-.94.236-1.674.97-1.91 1.91l-.258 1.036a.75.75 0 0 1-1.456 0l-.258-1.036a2.625 2.625 0 0 0-1.91-1.91l-1.036-.258a.75.75 0 0 1 0-1.456l1.036-.258a2.625 2.625 0 0 0 1.91-1.91l.258-1.036A.75.75 0 0 1 18 1.5ZM16.5 15a.75.75 0 0 1 .712.513l.394 1.183c.15.447.5.799.948.948l1.183.395a.75.75 0 0 1 0 1.422l-1.183.395c-.447.15-.799.5-.948.948l-.395 1.183a.75.75 0 0 1-1.422 0l-.395-1.183a1.5 1.5 0 0 0-.948-.948l-1.183-.395a.75.75 0 0 1 0-1.422l1.183-.395c.447-.15.799-.5.948-.948l.395-1.183A.75.75 0 0 1 16.5 15Z"/></svg>',
  community:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path fill-rule="evenodd" clip-rule="evenodd" d="M8.25 6.75a3.75 3.75 0 1 1 7.5 0 3.75 3.75 0 0 1-7.5 0ZM15.75 9.75a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM2.25 9.75a3 3 0 1 1 6 0 3 3 0 0 1-6 0ZM6.31 15.117A6.745 6.745 0 0 1 12 12a6.745 6.745 0 0 1 6.709 7.498.75.75 0 0 1-.372.568A12.696 12.696 0 0 1 12 21.75c-2.305 0-4.47-.612-6.337-1.684a.75.75 0 0 1-.372-.568 6.787 6.787 0 0 1 1.019-4.38Z"/><path d="M5.082 14.254a8.287 8.287 0 0 0-1.308 5.135 9.687 9.687 0 0 1-1.764-.44l-.115-.04a.563.563 0 0 1-.373-.487l-.01-.121a3.75 3.75 0 0 1 3.57-4.047ZM20.226 19.389a8.287 8.287 0 0 0-1.308-5.135 3.75 3.75 0 0 1 3.57 4.047l-.01.121a.563.563 0 0 1-.373.486l-.115.04c-.567.2-1.156.349-1.764.441Z"/></svg>',
  guide:
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true" focusable="false"><path d="M11.25 4.533A9.707 9.707 0 0 0 6 3a9.735 9.735 0 0 0-3.25.555.75.75 0 0 0-.5.707v14.25a.75.75 0 0 0 1 .707A8.237 8.237 0 0 1 6 18.75c1.995 0 3.823.707 5.25 1.886V4.533ZM12.75 20.636A8.214 8.214 0 0 1 18 18.75c.966 0 1.89.166 2.75.47a.75.75 0 0 0 1-.708V4.262a.75.75 0 0 0-.5-.707A9.735 9.735 0 0 0 18 3a9.707 9.707 0 0 0-5.25 1.533v16.103Z"/></svg>',
};

const NAV = [
  { label: "Products", href: "/download/", icon: NAV_SVG.products },
  { label: "Features", href: "/features/", icon: NAV_SVG.features },
  { label: "Community", href: "/community/", icon: NAV_SVG.community },
];

/* Footer columns live apart from the bar: the bar is icon tabs only. */
const FOOTER_COLS = [
  { title: "Products", links: [{ label: "Download", href: "/download/" }] },
  {
    title: "Documentation",
    links: [
      { label: "Features", href: "/features/" },
      { label: "Documentation", href: "/documentation/" },
      { label: "Terms of Service", href: "/documentation/#tos" },
      { label: "FAQ", href: "/documentation/#faq" },
      { label: "Guide", href: "/guide/" },
    ],
  },
  {
    title: "Community",
    links: [
      { label: "Reviews", href: "/community/#reviews" },
      { label: "Community FFlags", href: "/community/#fflags" },
    ],
  },
];

/* ---------------------------------------------------------
   Header / footer
   --------------------------------------------------------- */
function header(prefix, current) {
  const menu = NAV.map((item) => {
    const here = item.href === current;
    return `
        <div class="menu-item${here ? " is-active" : ""}">
          <a class="menu-link" href="${item.href}"${here ? ' aria-current="page"' : ""}><span class="mi-ico">${item.icon}</span><span class="mi-label">${item.label}</span></a>
        </div>`;
  }).join("");

  return `<header class="navbar">
      <div class="nav-inner">
        <a class="brand" href="/" aria-label="Leitostrap home">
          <img src="${prefix}Leitostrap.png" alt="Leitostrap logo" width="34" height="34">
        </a>

        <nav class="menu" id="primary-menu" aria-label="Main">
${menu.trim()}
        </nav>

        <div class="nav-social">
          <a href="/documentation/" aria-label="Documentation">${NAV_SVG.guide}</a>
          <a href="${LINKS.discord}" target="_blank" rel="noopener" aria-label="Discord">${socialSvg("discord")}</a>
          <a href="${LINKS.github}" target="_blank" rel="noopener" aria-label="GitHub">${socialSvg("github")}</a>
          <a href="${LINKS.youtube}" target="_blank" rel="noopener" aria-label="YouTube">${socialSvg("youtube")}</a>
        </div>

        <button class="nav-toggle" aria-label="Toggle menu" aria-controls="primary-menu"><span></span></button>
      </div>
    </header>`;
}

function footer(prefix) {
  const col = (title, links) => `
        <div>
          <h4>${title}</h4>
          <div class="footer-links">
            ${links.map((l) => `<a href="${l.href}">${l.label}</a>`).join("\n            ")}
          </div>
        </div>`;

  return `<footer class="footer">
      <div class="container">
        <div class="footer-top">
          <div class="footer-brand">
            <a class="brand" href="/">
              <img src="${prefix}Leitostrap.png" alt="Leitostrap logo" width="34" height="34">
              <span>Leito<em>strap</em></span>
            </a>
            <p>A lightweight, highly customizable client with open feature flags, constant updates and a community that builds it together.</p>
          </div>
          <div class="footer-social">
            <a href="${LINKS.discord}" target="_blank" rel="noopener" aria-label="Discord">${socialSvg("discord")}</a>
            <a href="${LINKS.github}" target="_blank" rel="noopener" aria-label="GitHub">${socialSvg("github")}</a>
            <a href="${LINKS.youtube}" target="_blank" rel="noopener" aria-label="YouTube">${socialSvg("youtube")}</a>
          </div>
        </div>

        <div class="footer-grid">
          ${FOOTER_COLS.map((c) => col(c.title, c.links)).join("\n          ")}
        </div>

        <div class="footer-bottom">
          <span>&copy; <span data-year>2026</span> Leitostrap. All rights reserved.</span>
          <span>Made with HTML, CSS &amp; JavaScript</span>
        </div>
      </div>
    </footer>`;
}

/* ---------------------------------------------------------
   Page shell
   --------------------------------------------------------- */
/* Link-preview copy: every embed shows the home description and the big
   launch artwork, whatever page is shared. */
const SITE_URL = "https://leitostrap-corporation.github.io/Website";
const OG_DESC =
  "An app built for Roblox, featuring customization and optimization&#10;Everything you can imagine doing in Roblox, you can do with Leitostrap.";
const OG_IMAGE = `${SITE_URL}/This-is-Leitostrap.png?v=${BUILD_ID}`;

function shell(page, langCode, extraDepth) {
  const depth = (page.slug ? 1 : 0) + (extraDepth || 0);
  const prefix = depth === 0 ? "./" : "../".repeat(depth);
  const langPrefix = langCode ? "/" + langCode : "";
  const url = langPrefix + (page.slug ? "/" + page.slug + "/" : "/");

  const rawHtml = `<!DOCTYPE html>
<html lang="${langCode || "en"}">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>${page.title} · Leitostrap</title>
  <meta name="description" content="${page.desc}">
  <meta name="theme-color" content="#07090c">
  <meta property="og:title" content="Leitostrap">
  <meta property="og:description" content="${OG_DESC}">
  <meta property="og:type" content="website">
  <meta property="og:url" content="${url}">
  <meta property="og:image" content="${OG_IMAGE}">
  <meta property="og:image:secure_url" content="${OG_IMAGE}">
  <meta property="og:image:type" content="image/png">
  <meta property="og:image:width" content="1024">
  <meta property="og:image:height" content="768">
  <meta property="og:image:alt" content="Leitostrap">
  <meta name="twitter:card" content="summary_large_image">
  <meta name="twitter:title" content="Leitostrap">
  <meta name="twitter:description" content="${OG_DESC}">
  <meta name="twitter:image" content="${OG_IMAGE}">
  <link rel="icon" href="${prefix}Leitostrap.ico">
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&family=Space+Grotesk:wght@500;600;700&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="${prefix}css/style.css?v=${BUILD_ID}">
</head>
<body>
  ${header(prefix, url)}

  <main>
${page.body}
  </main>

${footer(prefix)}
  <script>window.SUPABASE_CONFIG = ${JSON.stringify({ url: SUPABASE_URL, key: SUPABASE_KEY })};</script>
  <script src="${prefix}js/main.js?v=${BUILD_ID}"></script>
</body>
</html>
`;
  return rawHtml.replace(/(href|src)="\/(?!\/)/g, (m, attr) => {
    return `${attr}="${prefix}`;
  });
}

/* ---------------------------------------------------------
   Shared blocks
   --------------------------------------------------------- */
const pageHead = (crumb, title, text) => `    <section class="page-head">
      <div class="container">
        <span class="crumb"><a href="/">Home</a> <span>/</span> ${crumb}</span>
        <h1>${title}</h1>
        <p>${text}</p>
      </div>
    </section>`;

const section = (inner) => `    <section class="section">
      <div class="container">
${inner}
      </div>
    </section>`;

/* ---------------------------------------------------------
   Pages
   --------------------------------------------------------- */
const pages = [];

/* ---------- Home ---------- */
const TOUR_FEATURES = [
  {
    id: "tour",
    img: "/preview/principalpreview.png",
    alt: "Leitostrap FFlag Table Editor and Injector",
    title: "Apply your FFlags directly in Roblox",
    desc: "Edit, inject, and manage FastFlags live inside Roblox memory with a clean table editor and instant JSON presets.",
    cards: [
      { icon: "sliders-horizontal", title: "FFlag Editor", desc: "Edit Name, Value & Type in a clean table" },
      { icon: "zap", title: "FFlag Injector", desc: "Apply FastFlags live into Roblox memory" },
      { icon: "upload", title: "Import your FFlags", desc: "Load JSON presets in one click" },
      { icon: "download", title: "Export your FFlags", desc: "Save and share your custom configs" },
    ],
  },
  {
    id: "continue-tracker",
    img: "/preview/tour-continue.png",
    alt: "Leitostrap Continue Game Tracker with recent Roblox servers",
    title: "Continue Playing your Favorite Game",
    desc: "Pick up right where you left off with automatic tracking of your recent Roblox experiences and servers.",
    cards: [
      { icon: "play", title: "Rejoin Last Server", desc: "Jump straight back into your previous session" },
      { icon: "info", title: "Server Info & Status", desc: "Live player counts and server availability" },
    ],
  },
  {
    id: "lag-switch",
    img: "/preview/lagswithc.png",
    alt: "Leitostrap Lag Switch process freeze control panel",
    title: "Lag Switch",
    desc: "Freeze your Roblox client cleanly via hotkey for an instant tactical advantage.",
    cards: [
      { icon: "clock", title: "Lag Your Roblox", desc: "Freeze and unfreeze RobloxPlayerBeta cleanly" },
      { icon: "sliders-horizontal", title: "Toggle or Hold Mode", desc: "Timed freeze or hold-to-freeze control" },
      { icon: "keyboard", title: "Custom Hotkey & Timer", desc: "Bind any key with up to 1000 ms duration" },
      { icon: "boxes", title: "All Instances", desc: "Freeze every running Roblox client at once" },
    ],
  },
  {
    id: "fflag-hub",
    img: "/preview/tour-hub.png",
    alt: "Leitostrap FastFlag Hub showing Popular, Community, and Default presets",
    title: "FastFlag Hub",
    desc: "Search your FFlags for your favorite games with Popular, Community, and 46 Default game-ready presets.",
    cards: [
      { icon: "sparkles", title: "Popular & Default", desc: "46 game-ready presets built in" },
      { icon: "globe", title: "Community Presets", desc: "Live presets synced from the community" },
      { icon: "star", title: "Save & Bookmark", desc: "Keep your favorite configs organized" },
      { icon: "zap", title: "One-Click Apply", desc: "Load any preset straight into the editor" },
    ],
  },
];

const TOUR_HTML = TOUR_FEATURES.map((f, idx) => {
  const flipped = idx % 2 === 1 ? " is-flipped" : "";
  const cards = f.cards
    .map(
      (c) => `<div class="real-fcard">
                <div class="real-fcard-ico">${L(c.icon)}</div>
                <div class="real-fcard-body">
                  <b>${c.title}</b>
                  <span>${c.desc}</span>
                </div>
              </div>`
    )
    .join("\n              ");
  return `      <section class="real-feature-section${flipped}" id="${f.id}">
        <div class="real-feature-block reveal">
          <div class="real-feature-visual">
            <div class="real-feature-frame">
              <img src="${encodeURI(f.img)}" alt="${f.alt}" class="real-feature-image" loading="lazy" decoding="async" width="1366" height="720">
            </div>
          </div>
          <div class="real-feature-copy">
            <h2>${f.title}</h2>
            <p>${f.desc}</p>
            <div class="real-feature-cards">
              ${cards}
            </div>
          </div>
        </div>
      </section>`;
}).join("\n");

pages.push({
  slug: "",
  title: "Home",
  desc: "Leitostrap is a next-generation Roblox FastFlags injector & customization suite for Windows 10 and 11.",
  body: `    <div class="home-bg">

      <section class="hero hero-real">
        <div class="container">
          <h1 class="hero-title reveal">An app built for Roblox, featuring customization and optimization</h1>
          <p class="hero-sub reveal">Everything you can imagine doing in Roblox, you can do with Leitostrap.</p>

          <div class="hero-os reveal">
            <span>${osButtonSvg("windows")} Windows 10/11</span>
            <span class="os-soon">${LINUX_SVG} Linux <i class="os-badge">Soon</i></span>
            <span class="os-soon">${osButtonSvg("apple")} MacOS <i class="os-badge">Soon</i></span>
          </div>

          <div class="hero-actions reveal">
            <a class="btn btn-primary btn-lg" href="/download/">${L("download")} Download Now</a>
            <a class="btn btn-ghost btn-lg" href="/documentation/">${L("book-open")} Read the docs</a>
          </div>

          <p class="hero-tos reveal">Using Leitostrap means you agree to the <a href="/documentation/#tos">Terms of Service</a>.</p>

          <figure class="hero-preview reveal">
            <img src="/preview/principalpreview.png" alt="Leitostrap V8.0.0 FFlag Injector preview" width="1366" height="720">
          </figure>

          <div class="hstats reveal" id="live-stats">
            <div class="hstat"><b data-stat="downloads">34,890</b><span>Total Downloads</span></div>
            <div class="hstat"><b data-stat="members">6,991</b><span>In the Discord</span></div>
            <div class="hstat"><b>24/7</b><span>Support</span></div>
          </div>
        </div>
      </section>

      <div class="real-tour">
${TOUR_HTML}
      </div>
    </div>`,
});

/* ---------- Products / Download ---------- */
const DL_VERSION = "latest";
const DL_URL =
  `https://github.com/Leitostrap-Corporation/Leitostrap/releases/download/${DL_VERSION}/Leitostrap.exe`;

pages.push({
  slug: "download",
  title: "Download",
  desc: "Download Leitostrap for Windows 10 and 11 — FastFlags injector, FastFlag Hub, and customization suite.",
  body: `    <section class="dl-rework" aria-labelledby="product-title">
      <div class="container">
        <div class="dl-banner-card reveal">
          <div class="dl-banner-media" aria-hidden="true">
            <img src="/preview/download-hero.png" alt="" width="1600" height="640">
          </div>
          <div class="dl-copy-new">
            <span class="dl-eyebrow" data-os-label>WINDOWS APP</span>
            <h1 id="product-title">Download Leitostrap for Windows now</h1>
            <p>Install Leitostrap once and keep FastFlags, presets, Roblox builds, and customization tools in one focused desktop workspace.</p>
            <div class="dl-actions">
              <a class="dl-cta" href="${DL_URL}" data-download-now>
                ${osButtonSvg("windows")} <span>Download for Windows</span>
              </a>
            </div>
          </div>
        </div>

        <div class="dl-banner-card is-cook reveal">
          <div class="dl-banner-media" aria-hidden="true">
            <img src="/preview/download-cook.png" alt="" width="1600" height="640" loading="lazy">
          </div>
          <div class="dl-copy-new">
            <h2>Cook with your FastFlags now!</h2>
            <p>Combine live memory injection, custom presets, and instant in-game tweaks to push Roblox performance to the limit.</p>
          </div>
        </div>
      </div>
    </section>

    <section class="dl-progress" data-download-overlay aria-hidden="true">
      <div class="dl-progress-inner">
        <div class="dl-progress-logo">
          <img src="/Leitostrap.png" alt="Leitostrap" width="56" height="56">
          <span>Leito<em>strap</em></span>
        </div>
        <div class="dl-progress-track"><i data-download-bar></i></div>
        <div class="dl-progress-actions">
          <button type="button" class="dl-progress-back" data-download-close>Back</button>
          <a class="dl-progress-direct" href="${DL_URL}">Click here if it didn't start</a>
        </div>
      </div>
    </section>`,
});

/* ---------- Guide ---------- */
pages.push({
  slug: "guide",
  title: "Guide",
  desc: "A step-by-step guide to installing and using Leitostrap Injector V8.0.0.",
  body:
    section(`        <div class="steps">
          <div class="step reveal">
            <div>
              <h3>Download Leitostrap.exe</h3>
              <p>Get the latest single-executable build (V8.0.0) from the Download page. Always use the official GitHub release link.</p>
              <a class="card-link" href="/download/">Go to Download ${L("arrow-right")}</a>
            </div>
          </div>

          <div class="step reveal">
            <div>
              <h3>Launch &amp; Defender Setup</h3>
              <p>Run <code>Leitostrap.exe</code> directly — no installer or extra runtime setup needed. On first launch, approve the automatic Windows Defender exclusions for <code>%LocalAppData%\\Leitostrap</code> and <code>%LocalAppData%\\Roblox</code>.</p>
              <pre>%LocalAppData%/Leitostrap/
  presets/
  themes/
  logs/</pre>
            </div>
          </div>

          <div class="step reveal">
            <div>
              <h3>Language &amp; Discord Sign-In</h3>
              <p>Pick your preferred language in <code>Settings &rarr; Behavior</code> and optionally sign in with Discord OAuth2 to sync your usage hours, unlocked frames, missions, and Global Top 100 Leaderboard stats via Supabase.</p>
            </div>
          </div>

          <div class="step reveal" id="config">
            <div>
              <h3>Configure FFlags &amp; Mods</h3>
              <p>Use the <b>FFlag Table Editor</b> or browse <b>FFlag Hub</b> (Popular, Community, and 46 Default presets). Customize <b>Overlay HUD</b> (Keystrokes + CPS, FPS &amp; Ping, Spotify Now Playing) and <b>Lag Switch</b> under <b>Mods</b>.</p>
              <pre>FFlag Hub &gt; Browse &gt; Import Preset
Mods &gt; Overlay HUD &gt; RightShift to drag</pre>
            </div>
          </div>

          <div class="step reveal" id="commands">
            <div>
              <h3>Verify Offsets &amp; Launch</h3>
              <p>Open <code>Settings &rarr; Roblox</code> to check live <code>FFlags.hpp</code> offsets (<code>Supported</code> status), install the latest Roblox version if needed, and click <b>Launch</b>.</p>
            </div>
          </div>
        </div>

        <div class="callout warn reveal" style="margin-top:26px">
          ${L("triangle-alert")}
          <span>Outdated builds are automatically locked by the built-in GitHub Releases auto-updater so you always stay compatible with the latest Roblox client.</span>
        </div>`)
});

/* ---------- FAQ — questions + the wiki, merged into Documentation ---------- */
const FAQ_BLOCK = `    <section class="section" id="faq">
      <div class="container">
        <div class="section-head center head-tag reveal">
          <span class="kicker">FAQ</span>
          <h2>Everything you asked us (almost)</h2>
          <p>Quick answers to the questions that land in #support every week.</p>
        </div>

        <div class="accordion">
          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">Is Leitostrap free?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Yes. Leitostrap V8.0.0 — including the FFlag Table Editor, FFlag Hub, Overlay HUD, Lag Switch, 42 themes, and live offsets — is 100% free and open-source on <a href="${LINKS.injectorRepo}" target="_blank" rel="noopener">GitHub</a>.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">Is it safe to use?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>The source is public on <a href="${LINKS.injectorRepo}" target="_blank" rel="noopener">Leitostrap-Corporation/Leitostrap</a> and every release is published directly via GitHub Releases. The only memory access is on the Roblox process, to apply your FastFlags — see <a href="/documentation/#false-positives">Why false positives?</a> for the antivirus details.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">Will I get banned for using Leitostrap?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Leitostrap only touches FastFlags — engine settings, not gameplay. It doesn't aim, doesn't move and doesn't read other players. As with any client modification, use it responsibly — we can't promise what Roblox will do tomorrow.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">Why does my antivirus flag it?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Injectors use Windows memory APIs (<code>NtWriteVirtualMemory</code>) that malware also uses, and the exe is unsigned — so SmartScreen and Defender heuristics warn. On first setup, Leitostrap configures clean Windows Defender exclusions for <code>%LocalAppData%\\Leitostrap</code> and <code>%LocalAppData%\\Roblox</code>. Full breakdown in <a href="/documentation/#false-positives">Why False Positives</a>.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">Where are my settings stored?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>In <code>%LocalAppData%\\Leitostrap</code> on Windows. Presets, themes, and logs are stored locally, while optional Discord OAuth2 sign-in syncs your usage hours, unlocked frames, missions, and leaderboard stats globally via Supabase.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">What is a feature flag (FastFlag)?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>A FastFlag is a small switch that turns a Roblox engine feature on or off — better FPS, rendering tweaks, network tuning, or hidden settings. You can edit them directly in the FFlag Table Editor or import Popular, Community, and 46 Default presets from FFlag Hub.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">Which platforms are supported?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Windows 10 and Windows 11 (64-bit) with WebView2 runtime are supported. Linux and macOS support are planned for the future.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">The client crashes on startup — what now?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Make sure Windows Defender didn't quarantine <code>Leitostrap.exe</code>, ensure WebView2 Runtime is installed, and check the logs inside <code>%LocalAppData%\\Leitostrap</code>. More fixes in <a href="/documentation/#troubleshooting">Troubleshooting</a>.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">My flags don't inject — what now?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Open <code>Settings &rarr; Roblox</code> and verify that the live <code>FFlags.hpp</code> offsets show <b>Supported</b> for your installed Roblox version. If not, click <b>Install Latest</b> or wait for an offsets update.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">How do I update to the latest version?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Leitostrap V8.0.0 includes a built-in GitHub Releases auto-updater that checks <code>Leitostrap-Corporation/Leitostrap</code> and updates in place automatically. You can also grab the latest <code>Leitostrap.exe</code> from the <a href="/download/">Download</a> page.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">How does the Overlay HUD work?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Enable it in <code>Mods &rarr; Overlay</code> to render a transparent, click-through HUD with live Keystrokes + Mouse CPS, Roblox FPS &amp; Ping, and Spotify Now Playing. Press <code>RightShift</code> anytime to unlock and drag widgets anywhere.</div></div>
          </div>

          <div class="acc-item reveal">
            <button class="acc-btn" aria-expanded="false">Can I contribute?<span class="sign">${L("plus")}</span></button>
            <div class="acc-panel"><div>Absolutely. Star <a href="${LINKS.injectorRepo}" target="_blank" rel="noopener">Leitostrap-Corporation/Leitostrap</a> on GitHub, open an issue, send a pull request, or share presets on <a href="/community/#fflags">Community FFlags</a> and Discord.</div></div>
          </div>
        </div>
      </div>
    </section>`;

/* ---------------------------------------------------------
   Community — one page, two horizontal sections:
     1. Community Reviews   — auto-scrolling loop + "+" overlay
     2. Community FastFlags — search, tags, submit overlay
   --------------------------------------------------------- */
const tagBar = (listId, tags) => `          <div class="tag-bar" data-tag-bar="${listId}">
            <button type="button" class="tag-chip is-on" data-tag="all">All</button>
${tags
  .map((t) => `            <button type="button" class="tag-chip" data-tag="${t}">${t}</button>`)
  .join("\n")}
          </div>`;

const COMM_REVIEWS = `        <div class="section-head center head-tag reveal" id="reviews">
          <span class="kicker">Community</span>
          <h2>Community Reviews</h2>
          <p>What players say about Leitostrap — straight from our public database.</p>
          <div class="comm-stats">
            <div class="comm-stat"><b data-review="avg">—</b><span>Average Stars</span></div>
            <div class="comm-stat"><b data-review="count">—</b><span>Total Reviews</span></div>
            <div class="comm-stat"><b data-review="recommend">—</b><span>Recommend</span></div>
          </div>
        </div>

        <div class="comm-bar reveal">
          <button class="btn btn-primary" type="button" data-open-overlay="ov-review">${L("plus")} Write a review</button>
        </div>

        <div class="marquee reveal">
          <div class="marquee-track" id="reviews-list" data-marquee>
            <article class="review release-loading">${L("loader", "spin")} Loading reviews…</article>
          </div>
        </div>`;

const COMM_FLAGS = `        <div class="section-head center head-tag reveal" id="fflags">
          <span class="kicker">Live from the community</span>
          <h2>Community FastFlags</h2>
          <p>Search the flags players are running, copy the JSON and paste it into your client config.</p>
        </div>

        <div class="comm-bar reveal">
          <div class="ff-filter">${L("search")}
            <input type="search" id="fflag-search" data-search-for="fflags-list" placeholder="Search flags by name, tag or author…" aria-label="Search community flags">
          </div>
          ${tagBar("fflags-list", ["performance", "graphics", "fps", "ui", "visual"])}
          <button class="btn btn-primary" type="button" data-open-overlay="ov-flag">${L("plus")} Submit a flag</button>
        </div>

        <div class="hrow" id="fflags-list">
          <div class="flag"><div class="info"><p>Loading community flags…</p></div></div>
        </div>`;

const COMM_OVERLAYS = `    <div class="comm-overlay" id="ov-review" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Write a review">
      <div class="comm-card">
        <button class="comm-close" type="button" data-close-overlay aria-label="Close">${L("x")}</button>
        <div class="rf-head">
          <h3>Write a review</h3>
          <p>Posted straight to our public database — no account needed.</p>
        </div>
        <form class="review-form" id="review-form" novalidate>
          <div class="rf-row">
            <input class="rf-input" type="text" id="rf-name" name="name" placeholder="Your name" maxlength="40" autocomplete="nickname" required>
            <div class="star-picker" id="star-picker" role="radiogroup" aria-label="Rating">
              <button type="button" class="star is-on" data-value="1" aria-label="1 star">&#9733;</button>
              <button type="button" class="star is-on" data-value="2" aria-label="2 stars">&#9733;</button>
              <button type="button" class="star is-on" data-value="3" aria-label="3 stars">&#9733;</button>
              <button type="button" class="star is-on" data-value="4" aria-label="4 stars">&#9733;</button>
              <button type="button" class="star is-on" data-value="5" aria-label="5 stars">&#9733;</button>
            </div>
          </div>
          <textarea class="rf-input" id="rf-text" name="text" rows="3" placeholder="What do you think about Leitostrap?" maxlength="600" required></textarea>
          <div class="rf-foot">
            <span class="rf-msg" id="review-msg" role="status" aria-live="polite"></span>
            <button class="btn btn-primary" type="submit" id="rf-submit">Post review</button>
          </div>
        </form>
      </div>
    </div>

    <div class="comm-overlay" id="ov-flag" aria-hidden="true" role="dialog" aria-modal="true" aria-label="Submit a flag">
      <div class="comm-card">
        <button class="comm-close" type="button" data-close-overlay aria-label="Close">${L("x")}</button>
        <div class="rf-head">
          <h3>Submit a flag</h3>
          <p>Posted straight to our public database — no account needed.</p>
        </div>
        <form class="review-form" id="fflag-form" novalidate>
          <div class="rf-row">
            <input class="rf-input" type="text" id="ff-name" name="name" placeholder="Preset name (e.g. FPS Boost, Texture pack, Smooth lighting)" maxlength="120" required>
            <input class="rf-input" type="text" id="ff-author" name="author" placeholder="Your name" maxlength="40" autocomplete="nickname" required>
          </div>
          <div class="rf-row">
            <input class="rf-input" type="text" id="ff-tags" name="tags" placeholder="Tags (comma separated: performance, graphics, fps)" maxlength="120">
          </div>
          <div class="rf-json">
            <textarea class="rf-input" id="ff-json" name="json" rows="5" placeholder='JSON — paste the whole file, no size limit (e.g. { "DFIntTaskSchedulerTargetFps": 144 })' required></textarea>
            <label class="btn btn-ghost rf-import" title="Import a .json file into the box">${L("upload")} Import .json<input type="file" id="ff-import" accept=".json,application/json" hidden></label>
          </div>
          <textarea class="rf-input" id="ff-desc" name="description" rows="3" placeholder="Description — what does this preset do and why should people use it?" maxlength="600" required></textarea>
          <div class="rf-foot">
            <span class="rf-msg" id="fflag-msg" role="status" aria-live="polite"></span>
            <button class="btn btn-primary" type="submit" id="ff-submit">Submit flag</button>
          </div>
        </form>
      </div>
    </div>`;

pages.push({
  slug: "community",
  title: "Community",
  desc: "Community reviews and FastFlags for Leitostrap.",
  body:
    section(COMM_REVIEWS) +
    "\n" +
    section(COMM_FLAGS) +
    "\n" +
    COMM_OVERLAYS,
});

/* ---------- Wiki ---------- */
const PAGES_META = [
  { label: "Download", href: "/download/" },
  { label: "Community FFlags", href: "/community/#fflags" },
  { label: "Reviews", href: "/community/#reviews" },
  { label: "Guide", href: "/guide/" },
  { label: "FAQ", href: "/faq/" },
];

const WIKI_SECTIONS = [
  {
    heading: "Get started",
    icon: "sparkles",
    items: [
      { title: "Welcome", href: "#welcome", icon: "rocket" },
      { title: "What is Leitostrap?", href: "#what", icon: "book-open" },
    ],
  },
  {
    heading: "Legal & safety",
    icon: "file-text",
    items: [
      { title: "Terms of Service", href: "#tos", icon: "file-text" },
      { title: "Privacy of Service", href: "#privacy", icon: "shield-check" },
      { title: "Why False Positives", href: "#false-positives", icon: "triangle-alert" },
    ],
  },
  {
    heading: "Help & community",
    icon: "life-buoy",
    items: [
      { title: "Troubleshooting", href: "#troubleshooting", icon: "wrench" },
      { title: "Team & credits", href: "#team", icon: "users" },
      { title: "FAQ", href: "#faq", icon: "circle-help" },
    ],
  },
];

/* icon chip next to each section title inside the article */
const WIKI_ICONS = {
  what: "book-open",
  tos: "file-text",
  privacy: "shield-check",
  "false-positives": "triangle-alert",
  troubleshooting: "wrench",
  team: "users",
};

const wikiSidebar = () => {
  const groups = WIKI_SECTIONS.map(
    (s) => `
        <div class="wks-group">
          ${s.heading ? `<h4>${L(s.icon)}<span>${s.heading}</span></h4>` : ""}
          <ul>
            ${s.items
              .map(
                (it) =>
                  `<li><a href="/documentation/${it.href}" data-wiki-link>${L(it.icon)}<span>${it.title}</span></a></li>`
              )
              .join("\n            ")}
          </ul>
        </div>`
  ).join("");
  return `<div class="wiki-side">
        <nav class="wiki-nav" id="wiki-nav" aria-label="Wiki navigation">
${groups}
        </nav>
      </div>`;
};

const wikiSection = (id, kicker, title, html) =>
  `        <section class="wiki-article reveal" id="${id}">
          <div class="wa-head">
            <span class="wa-ico">${L(WIKI_ICONS[id] || "book-open")}</span>
            <div class="wa-title">
              <span class="kicker">${kicker}</span>
              <h2>${title}</h2>
            </div>
          </div>
${html}
        </section>`;



/* Team — avatars resolve at runtime from Discord (see main.js) */
const TEAM = [
  { name: "Leito", id: "1086319417761202256", tag: "Owner & Founder", icon: "star", owner: true },
  { name: "!", id: "909416193893486602", tag: "Developer", icon: "terminal" },
  { name: "caiox", id: "1116497034283847770", tag: "Developer", icon: "terminal" },
  { name: "Winnie", id: "1267942307269836912", tag: "Developer", icon: "terminal" },
];

const teamCards = TEAM.map((m) => {
  const def = Number((BigInt(m.id) >> 22n) % 6n); // Discord default avatar while the real one loads
  return `              <div class="team-card reveal${m.owner ? " is-owner" : ""}">
                <img class="team-ava" data-dc-user="${m.id}" src="https://cdn.discordapp.com/embed/avatars/${def}.png" alt="${m.name}" width="52" height="52" loading="lazy">
                <div class="team-meta">
                  <b>${m.name}</b>
                  <span class="team-tags"><span class="team-tag${m.owner ? " is-owner" : ""}">${L(m.icon)} ${m.tag}</span></span>
                </div>
                <a class="team-dc" href="https://discord.com/users/${m.id}" target="_blank" rel="noopener" aria-label="Open ${m.name}'s Discord profile">${socialSvg("discord")}</a>
              </div>`;
}).join("\n");

const WIKI_BODY = section(`        <div class="wiki-grid">
${wikiSidebar()}

          <div class="wiki-main" id="wiki-main">
            <header class="wiki-hero wiki-head" id="welcome">
              <div class="wiki-head-top">
                <div>
                  <span class="kicker">Documentation</span>
                  <h1>Welcome</h1>
                </div>
              </div>
              <p class="wiki-lead">Welcome to the official Leitostrap documentation — the single place where everything about the Leitostrap Injector (V8.0.0) is written down: what it is, the Terms of Service, how your privacy is handled, why antivirus tools sometimes flag memory injectors, troubleshooting, and the FAQ.</p>
              <p class="wiki-lead">If you are new, start with <a href="/documentation/#what" data-wiki-link>What is Leitostrap?</a>; if something is broken, jump straight to <a href="/documentation/#troubleshooting" data-wiki-link>Troubleshooting</a> or the <a href="/documentation/#faq" data-wiki-link>FAQ</a> below. Use the sidebar on the left to move between sections — and if you still need a human, our <a href="${LINKS.discord}" target="_blank" rel="noopener">Discord</a> is one click away.</p>
            </header>

            <div class="wiki-body">
${wikiSection(
  "what",
  "Overview",
  "What is Leitostrap?",
  `              <p><b>Leitostrap V8.0.0</b> is a next-generation Roblox FastFlags injector and customization suite built as a single-executable C# + WebView2 application. It customizes and optimizes how Roblox runs <i>on your machine</i> — changing engine settings (FastFlags), live overlays, and visual mods without modifying gameplay for other players.</p>
              <p>The project is open-source on <a href="${LINKS.injectorRepo}" target="_blank" rel="noopener">GitHub (Leitostrap-Corporation/Leitostrap)</a>, ships with an automatic GitHub Releases updater, and integrates with <a href="/community/#fflags">Community FFlags</a>.</p>

              <h3>Core suite (V8.0.0)</h3>
              <ul class="spec-list">
                <li><span>Single-Executable Injector</span><span>standalone <code>Leitostrap.exe</code> with embedded web assets, GitHub Releases auto-updater, and outdated version lock</span></li>
                <li><span>FFlag Table Editor &amp; Hub</span><span>clean tabular FFlag editor (Name, Value, Type) plus Popular, Community, and 46 Default game-ready presets</span></li>
                <li><span>Live Offsets &amp; Tracker</span><span>fetches live <code>FFlags.hpp</code> offsets to show Supported status, one-click Install Latest, and Continue Game Tracker</span></li>
                <li><span>Mods &amp; Overlay HUD</span><span>transparent click-through HUD (Keystrokes + Mouse CPS, FPS &amp; Ping, Spotify Now Playing), Lag Switch, Custom Sky, Avatar &amp; Ambient</span></li>
                <li><span>Themes, RPC &amp; Cloud Sync</span><span>42 static &amp; animated themes, localized Discord Rich Presence, Multi-Language support, and Global Top 100 Leaderboard via Supabase</span></li>
              </ul>

              <h3>How it works</h3>
              <ol>
                <li><b>Verify</b> — Leitostrap checks live <code>FFlags.hpp</code> offsets against your installed Roblox version and marks it <code>Supported</code>.</li>
                <li><b>Inject</b> — your FastFlags are applied directly into the running Roblox client's memory; no game files are permanently altered.</li>
                <li><b>Customize</b> — Overlay HUD, Lag Switch, Discord Rich Presence, and 42 themes run alongside your session.</li>
              </ol>

              <h3>What we believe</h3>
              <ul class="spec-list">
                <li><span>100% Free</span><span>every feature in Leitostrap V8.0.0 is completely free with no paywalls or paid keys</span></li>
                <li><span>Open Source</span><span>public C# + WebView2 codebase on <a href="${LINKS.injectorRepo}" target="_blank" rel="noopener">GitHub</a></span></li>
                <li><span>Local First</span><span>presets, themes, and logs live in <code>%LocalAppData%\\Leitostrap</code>; Discord OAuth2 cloud sync is optional</span></li>
                <li><span>Community-built</span><span>community presets, reviews, and global leaderboards built together</span></li>
              </ul>
              <p>New here? Follow the <a href="/guide/">Guide</a> for a quick walkthrough, or grab <code>Leitostrap.exe</code> from the <a href="/download/">Download</a> page.</p>`
)}

${wikiSection(
  "tos",
  "Legal",
  "Terms of Service",
  `              <p>These terms govern your use of the Leitostrap website, the Leitostrap Injector application (<code>Leitostrap.exe</code>), and community services (together, “the services”). By downloading, running, or contributing to Leitostrap, or by participating in our Discord, you agree to everything written below. If you do not agree, do not use the services.</p>

              <h3>1. Who we are</h3>
              <p>Leitostrap is an independent, community-run project hosted under Leitostrap-Corporation. We are not affiliated with, endorsed by, or sponsored by Roblox Corporation, Microsoft, Discord, or any other company named on this site. All trademarks belong to their respective owners.</p>

              <h3>2. Eligibility</h3>
              <p>You must be at least 13 years old (or the minimum digital-consent age in your country) to use the services. If you are a minor, a parent or guardian must agree to these terms on your behalf.</p>

              <h3>3. What the services are</h3>
              <p>Leitostrap is a free software utility that customizes your own Roblox client — FastFlags injection, live offsets checking, Overlay HUD, Lag Switch, themes, and game tracking. The website provides documentation, downloads, and community-submitted content (reviews and feature flags). Everything is free.</p>

              <h3>4. License grant</h3>
              <p>We grant you a personal, non-exclusive, non-transferable, and revocable license to use Leitostrap on your own devices. Open-source components may be studied and modified for personal use under the license published in the <a href="${LINKS.injectorRepo}" target="_blank" rel="noopener">Injector repository</a>; you may not rebrand them, sell them, or distribute tampered builds.</p>

              <h3>5. Acceptable use</h3>
              <p>You agree not to: distribute malware or tampered builds; bypass version locks or tamper with leaderboard/event data; manipulate community votes; use the services to violate Roblox's Community Standards, these terms, or any applicable law; or harass, spam, or impersonate other members in our community channels.</p>

              <h3>6. Roblox and third-party terms</h3>
              <p>Your use of Roblox itself is governed by Roblox's own Terms of Use and Community Standards — following these terms never exempts you from those. Leitostrap only modifies client settings on your machine, gives you no rights over Roblox content, and must never be used to gain an unfair advantage over other players.</p>

              <h3>7. Community content and conduct</h3>
              <p>Reviews and FastFlag presets you submit are public. We may moderate, edit, or remove content, and suspend access for breaches of section 5 — including submitting malicious presets or abusing community leaderboards. Moderator decisions are final, though you can always appeal in <code>#support</code>.</p>

              <h3>8. Your content</h3>
              <p>You keep ownership of everything you submit. By posting it you grant us a worldwide, royalty-free license to host, display, and redistribute it inside the services (for example, featuring a preset on Community FFlags or FFlag Hub). You confirm your content is yours to share and does not infringe anyone's rights.</p>

              <h3>9. Intellectual property</h3>
              <p>The Leitostrap name, logo, website design, and original code are ours or licensed to us. Nothing here transfers that ownership. You may link to us, quote our documentation, and make personal-use modifications; anything else needs written permission.</p>

              <h3>10. Open source and third-party services</h3>
              <p>The services rely on third parties — GitHub (releases and live offsets), Supabase (optional cloud sync, leaderboards, reviews, and community flags), Discord (community, OAuth2 sign-in, and Rich Presence), and Roblox (the game) — and their terms apply whenever you use them.</p>

              <h3>11. No warranty</h3>
              <p>The services are provided “as is” and “as available”. We do not guarantee that FastFlags keep working after a Roblox update, that the app is uninterrupted or error-free, or that any particular FPS gain is achievable on your hardware. You use them at your own risk and keep your own backups of presets.</p>

              <h3>12. Limitation of liability</h3>
              <p>To the maximum extent permitted by law, the Leitostrap team is not liable for indirect, incidental, or consequential damages — data loss, hardware damage, account actions taken by Roblox, or lost profits — arising from your use of the services. Since Leitostrap is provided free of charge, our total liability is zero.</p>

              <h3>13. Indemnification</h3>
              <p>You agree to indemnify the Leitostrap team against claims resulting from your misuse of the services, your submitted content, or your violation of these terms or third-party agreements such as Roblox's.</p>

              <h3>14. Suspension and termination</h3>
              <p>You may stop using the services at any time — delete <code>Leitostrap.exe</code> and <code>%LocalAppData%\\Leitostrap</code>. We may suspend or revoke access (Discord bans, leaderboard removal, or community bans) when these terms are breached. Sections 8–13 survive any termination.</p>

              <h3>15. Changes to these terms</h3>
              <p>We may update this page as the project grows; the latest version always lives here, with its date at the bottom. Continuing to use the services after a change means you accept it, and material changes are announced in Discord first.</p>

              <h3>16. Contact</h3>
              <p>Questions about these terms? Open a thread in <a href="${LINKS.discord}" target="_blank" rel="noopener">Discord</a> or an issue on <a href="${LINKS.injectorRepo}" target="_blank" rel="noopener">GitHub</a> — we read both every day. Last updated: December 2026.</p>`
)}

${wikiSection(
  "privacy",
  "Legal",
  "Privacy of Service",
  `              <p>This policy explains what Leitostrap does — and does <i>not</i> do — with information. Local presets, themes, and logs stay on your PC, and cloud features (leaderboards, unlocked frames, missions) are opt-in via Discord OAuth2.</p>

              <h3>1. Information we do not collect</h3>
              <ul class="spec-list">
                <li><span>No hidden telemetry</span><span>the app never secretly collects your files, screenshots, chats, or Roblox inventory</span></li>
                <li><span>No tracking cookies</span><span>this website sets no cookies and runs no advertising or analytics trackers</span></li>
                <li><span>No required account</span><span>you can use the FFlag editor, Overlay HUD, and Lag Switch locally without signing in</span></li>
              </ul>

              <h3>2. Information that stays on your machine</h3>
              <p>Your settings, presets, themes, and logs live in <code>%LocalAppData%\\Leitostrap</code> on Windows. Deleting that folder removes all local app data.</p>

              <h3>3. Network requests the app makes</h3>
              <ul class="spec-list">
                <li><span>GitHub</span><span>checks <code>Leitostrap-Corporation/Leitostrap</code> for auto-updates and downloads live <code>FFlags.hpp</code> offsets</span></li>
                <li><span>Supabase (Optional Cloud Sync)</span><span>if you sign in with Discord OAuth2, persists usage time, FFlags imported, candies, unlocked frames/effects, and 24h missions for the Global Top 100 Leaderboard</span></li>
                <li><span>Discord (Optional)</span><span>local IPC for Rich Presence showing your active section or Roblox game</span></li>
              </ul>

              <h3>4. Content you submit on purpose</h3>
              <p>Reviews and community flag submissions on this website go to our public Supabase database: the display name, rating, text, tags, and JSON you typed — nothing else. Want a review or flag removed? Ask in Discord and we will delete it.</p>

              <h3>5. This website</h3>
              <p>The site is static HTML, CSS, and JavaScript: no cookies, no trackers, no fingerprinting. Fonts are served by Google Fonts, and Team avatars are resolved via japi.rest from Discord's CDN.</p>

              <h3>6. Contact &amp; removal</h3>
              <p>You can request deletion of any submitted review, community flag, or cloud leaderboard entry anytime in <a href="${LINKS.discord}" target="_blank" rel="noopener">Discord</a>. Last updated: December 2026.</p>`
)}












${wikiSection(
  "false-positives",
  "Security",
  "Why False Positives",
  `              <p><b>Short version:</b> antivirus tools flag Leitostrap because it <i>looks</i> like the thing malware does — opening a process and writing to its memory — not because it <i>is</i> malware. There is no virus, no backdoor and no data collection in any Leitostrap build.</p>

              <h3>What you might see</h3>
              <ul class="spec-list">
                <li><span>SmartScreen</span><span>“Windows protected your PC” on the first run of an unknown exe</span></li>
                <li><span>Defender</span><span>“Trojan:Win32/Wacatac” or “Behavior:Win32/Susp” quarantining the file</span></li>
                <li><span>Other AVs</span><span>Kaspersky / Avast “not-a-virus” and “hacktool” classifications</span></li>
                <li><span>Result</span><span>the file disappears, or the injector can no longer find Roblox</span></li>
              </ul>

              <h3>Reason 1 — we use memory APIs</h3>
              <p>FastFlags are applied while Roblox runs, which means calling <code>NtWriteVirtualMemory</code>, <code>NtReadVirtualMemory</code> and friends from <code>ntdll.dll</code>. Those exact APIs are used by Cheat Engine, x64dbg, Process Hacker, game overlays and language translators — and by malware. An antivirus cannot inspect intent, so any unsigned caller of these APIs inherits the suspicion.</p>

              <h3>Reason 2 — the exe is unsigned</h3>
              <p>Code-signing certificates require a registered company and a yearly fee; Leitostrap is a volunteer project, so builds ship unsigned. SmartScreen and cloud heuristics start every unknown publisher at zero reputation, and “new publisher + memory APIs” trips the generic detections almost every time.</p>

              <h3>Reason 3 — the behavior silhouette</h3>
              <p>“Launch a process → read its memory → change protection → write bytes” is the classic injector silhouette. It is exactly what legitimate tools do (RGB software, input remappers, mod loaders, debuggers) and exactly what malware loaders do, so heuristics pick the scary interpretation: for a vendor, a false positive is cheaper than a miss.</p>

              <h3>Reason 4 — generic launcher heuristics</h3>
              <p>The Bootstrapper downloads and runs executables, which generic heuristics lump in with bundlers and PUPs. We bundle nothing — no adware, no toolbars, no silent installers: one file that does exactly what this site says it does.</p>

              <h3>What we do to stay clean</h3>
              <ul class="spec-list">
                <li><span>Open source</span><span>every line is auditable on GitHub before you run anything</span></li>
                <li><span>Checksums</span><span>each release publishes a SHA-256 you can compare against your download</span></li>
                <li><span>No packing</span><span>binaries are not obfuscated or encrypted — packing itself looks suspicious</span></li>
                <li><span>Scanned</span><span>builds go through multi-engine scans before publishing; results on request</span></li>
              </ul>

              <h3>How to verify in 2 minutes</h3>
              <ol>
                <li>Download from the official <a href="/download/">Download</a> page only.</li>
                <li>Compare your file's SHA-256 with the published one: <code>certutil -hashfile Leitostrap.exe SHA256</code>.</li>
                <li>Upload it to VirusTotal yourself and read the community comments, not just the score.</li>
                <li>Or build from source — the repositories are public.</li>
              </ol>

              <h3>How to whitelist (Windows Defender)</h3>
              <ol>
                <li>Restore the quarantined file first: Windows Security → Virus & threat protection → Protection history → the entry → <b>Actions → Restore</b>.</li>
                <li>Add an exclusion <i>before</i> re-extracting, or Defender eats the file again: the same screen → <b>Exclusions → Add an exclusion</b> → folder → your Leitostrap folder (also exclude <code>%appdata%/Leitostrap</code>).</li>
                <li>SmartScreen on an unsigned exe: double-click the blocked file → <b>More info → Run anyway</b>, or unblock it in the file's Properties.</li>
                <li>Other AV? Add the same two folders in its exclusions page — every vendor dashboard has one (Kaspersky: Settings → Additional → Threats and Exclusions).</li>
              </ol>

              <h3>Still nervous?</h3>
              <p>Fair enough — you should be careful what you run. Read the source, try the build in a sandbox or VM first, keep the checksums handy, and ask us anything in <a href="${LINKS.discord}" target="_blank" rel="noopener">Discord</a>. We submit false-positive reports to Microsoft and the major vendors regularly — if you report one too, it helps every Leitostrap user.</p>`
)}

${wikiSection(
  "troubleshooting",
  "Support",
  "Troubleshooting",
  `              <p>Work through the steps in order — they are sorted by how often they actually fix things. Every step assumes the latest build from the <a href="/download/">Download</a> page.</p>

              <h3>Before anything: logs and a clean slate</h3>
              <ol>
                <li><b>Grab the log</b> — open <code>%appdata%\Leitostrap\logs\latest.log</code>; the last 20 lines almost always contain the real error.</li>
                <li><b>Back up your presets</b> — copy the <code>presets</code> folder somewhere safe.</li>
                <li><b>Safe reset</b> — close the app, delete <code>config.json</code> (presets are untouched), start the app. Problem gone? One of your settings caused it — re-enable them one by one.</li>
              </ol>

              <h3>Roblox doesn't start</h3>
              <ul class="spec-list">
                <li><span>Overlays first</span><span>close Discord overlay, OBS and MSI Afterburner/RivaTuner — they inject too and collide</span></li>
                <li><span>Re-apply config</span><span>use the registry repair / re-apply configuration option in the launcher</span></li>
                <li><span>Channel</span><span>switch launcher channel (LIVE ↔ preview) if Roblox just updated and the preset targets the old build</span></li>
                <li><span>Other launchers</span><span>close every other bootstrapper — two tools writing the same files means a broken start</span></li>
              </ul>

              <h3>Green dot never appears (Roblox not detected)</h3>
              <ol>
                <li>Wait until you are fully in the client, then give it a couple of seconds.</li>
                <li>Run Leitostrap <b>as administrator</b> once — memory access across elevation levels fails silently.</li>
                <li>Check no second instance of the app is already running in the tray.</li>
                <li>Confirm it's <code>RobloxPlayerBeta.exe</code> in Task Manager — Studio or web launches are not detected.</li>
              </ol>

              <h3>Flags don't inject / nothing changes</h3>
              <ol>
                <li>Wait for the green dot before judging — injection starts after detection.</li>
                <li>Turn on <b>Re-apply</b> with a short interval: Roblox resets many values, so a one-shot inject looks like “nothing happened”.</li>
                <li>Enable <b>Smart mode</b> — it picks the exact moment to inject so the values survive startup.</li>
                <li>Refresh <b>live offsets</b> — after a Roblox update, old signatures stop matching and injection silently does nothing.</li>
                <li>Verify: read a flag back in the FFlag editor 30 seconds later. Value reverted? It's a re-apply problem, not an injection problem.</li>
              </ol>

              <h3>Crash right after injection</h3>
              <ol>
                <li>Almost always a bad int or float flag (absurd FPS caps, broken scheduler values). Start with an <b>empty preset</b> to confirm.</li>
                <li>Bisect your preset: disable half your flags, test, repeat — two minutes finds the culprit.</li>
                <li>Use <b>FFlagLimiter</b> in the AHK injector: its 60+ limits clamp dangerous ranges automatically.</li>
                <li>Remove any community flag you added last; check its page on Community FFlags for known issues.</li>
              </ol>

              <h3>Antivirus quarantined or deleted the file</h3>
              <p>That's a false positive, not an infection — restore and whitelist in two minutes following <a href="#false-positives">Why False Positives</a>. Add the exclusion <i>before</i> extracting again, or Defender will eat it a second time.</p>

              <h3>Theme or background doesn't apply</h3>
              <ol>
                <li>Hit <b>Re-apply theme</b>, then restart the client — some surfaces only rebuild on launch.</li>
                <li>Images: PNG, JPG or GIF under a few MB; giant GIFs fail silently. Try the default theme first to confirm the pipeline works.</li>
                <li>Make sure the app can write to its folder — no read-only install location and no OneDrive folder redirection.</li>
              </ol>

              <h3>Discord Rich Presence not showing</h3>
              <ol>
                <li>Start Discord <b>before</b> Roblox, then restart the game.</li>
                <li>Discord → Settings → Activity Privacy → enable “Display current activity as a status message”.</li>
                <li>Disable other presence tools (Steam, other clients) fighting for the same slot, then restart Discord completely.</li>
              </ol>

              <h3>Multi-instance won't launch a second client</h3>
              <ol>
                <li>Close every existing Roblox window first — the flag only unlocks the <i>next</i> launches.</li>
                <li>Enable multi-instance in the launcher's boot style options and re-apply.</li>
                <li>Roblox changes this behavior every few updates — if the toggle stopped working this week, update the app.</li>
              </ol>

              <h3>AHK injector errors</h3>
              <ol>
                <li>You need <b>AutoHotkey v2</b> — v1 fails instantly with a syntax error dialog.</li>
                <li>Right-click the script → Run with AutoHotkey, or associate <code>.ahk</code> files with the v2 exe.</li>
                <li>Run it from an ordinary folder (not a synced Desktop) with <code>RobloxPlayerBeta.exe</code> already open.</li>
              </ol>

              <h3>Preset / JSON import fails</h3>
              <ol>
                <li>It must be a valid JSON <i>object</i> — no trailing commas, no comments, not wrapped in an array.</li>
                <li>Paste it into the Community FFlags box first: the parse error shows up there in plain text.</li>
                <li>Huge presets? Split them — you don't need 500 flags active at once.</li>
              </ol>

              <h3>Performance got worse</h3>
              <ol>
                <li>Reset to the <b>default profile</b> and re-run hardware auto-detect — a preset tuned for another GPU hurts more than it helps.</li>
                <li>Remove other FPS unlockers and tweakers: two tools fighting over the same scheduler causes stutters.</li>
                <li>Compare like for like — same game, same server type — because Roblox itself swings hard between updates.</li>
              </ol>

              <h3>Still stuck?</h3>
              <p>Bring to <a href="${LINKS.discord}" target="_blank" rel="noopener">#support</a>: the app version, your Windows build, what you expected, what happened instead, and the last 20 lines of <code>latest.log</code>. A screenshot of the error helps too — we answer daily, and most tickets close on the first reply.</p>`
)}



${wikiSection(
  "team",
  "Info",
  "Team &amp; credits",
  `              <p>The people behind Leitostrap. The badge on each card opens the member's Discord profile, and the avatars (and names) are resolved live from Discord — when a member changes theirs, this page updates by itself.</p>

              <div class="team-grid">
${teamCards}
              </div>

              <h3>Special thanks</h3>
              <ul class="spec-list">
                <li><span>Theo</span><span>scraping and sharing the injection offsets on release day</span></li>
                <li><span>The beta testers</span><span>every build ships broken somewhere — they find it before you do</span></li>
                <li><span>The community</span><span>flag votes, bug reports, presets and reviews that shape every release</span></li>
              </ul>`
)}
            </div>
          </div>
        </div>`);

/* ---------- Features (rainbowclient.xyz/features style) ---------- */
const FEATURE_GROUPS = [
  {
    title: "FastFlags & Engine",
    sub: "Live memory injection, presets, and offset tools",
    items: [
      { icon: "sliders-horizontal", name: "FFlag Table Editor", desc: "Edit Name, Value, and Type with instant search." },
      { icon: "zap", name: "Live FFlag Injector", desc: "Apply FastFlags directly into Roblox memory." },
      { icon: "globe", name: "FastFlag Hub", desc: "Popular, Community, and 46 Default game presets." },
      { icon: "database", name: "Live Offsets (FFlags.hpp)", desc: "Auto-fetch offsets and verify Supported builds." },
      { icon: "cpu", name: "Engine Offsets Database", desc: "Search 15,000+ Lighting, Sky, and DataModel offsets." },
      { icon: "upload", name: "JSON Import & Export", desc: "Import, export, and manage multi-file FFlag presets." },
    ],
  },
  {
    title: "Mods",
    sub: "HUD widgets and client-side mods",
    items: [
      { icon: "panels-top-left", name: "Overlay HUD", desc: "Transparent click-through HUD unlocked with RightShift." },
      { icon: "keyboard", name: "Keystrokes & CPS", desc: "Live keyboard cluster and mouse CPS overlay widget." },
      { icon: "gauge", name: "FPS & Ping Telemetry", desc: "Real-time Roblox FPS, ping, and active game bar." },
      { icon: "play", name: "Spotify Now Playing", desc: "Live album art and track progress on your HUD." },
      { icon: "clock", name: "Lag Switch", desc: "Toggle or hold process freeze with custom hotkeys." },
      { icon: "users", name: "Custom Avatar", desc: "Client-side Korblox Right Leg and Headless overrides." },
    ],
  },
  {
    title: "Roblox",
    sub: "Version management, FPS uncap, and process tools",
    items: [
      { icon: "history", name: "Continue Game Tracker", desc: "Track recent servers and rejoin in one click." },
      { icon: "download", name: "Version Manager", desc: "Install latest Roblox, switch builds, or uninstall." },
      { icon: "zap", name: "UnCap FPS", desc: "Set 60–999, Unlimited, or custom FramerateCap." },
      { icon: "shield-check", name: "Roblox HWID Spoofer", desc: "Randomize network IDs, hardware profile, and caches." },
      { icon: "terminal", name: "Console Redirection", desc: "Capture info, warn, print, and error streams." },
      { icon: "boxes", name: "Auto Apply & Multi-Instance", desc: "Auto-apply FFlags sequentially or to all clients." },
    ],
  },
  {
    title: "Customization",
    sub: "Themes, Discord RPC, and community rankings",
    items: [
      { icon: "palette", name: "42 Themes", desc: "22 static palettes and 20 GPU-animated themes." },
      { icon: "image", name: "Custom Backgrounds & CSS", desc: "PNG/GIF/URL backgrounds, blur, and live CSS." },
      { icon: "sparkles", name: "Discord Rich Presence", desc: "Show active section, game thumbnail, and FFlag count." },
      { icon: "star", name: "Global Top 100 Leaderboard", desc: "Rankings for Usage Time, FFlags, and Candies." },
      { icon: "compass", name: "Events & Candy Roulette", desc: "25-day Advent Calendar, 24h missions, and frames." },
      { icon: "rocket", name: "Auto-Update & Defender", desc: "GitHub Releases auto-updater and clean exclusions." },
    ],
  },
];

const FEATURES_BODY = `    <section class="feat-hero">
      <div class="container">
        <h1>Features</h1>
        <p>Every tool, mod, and customization feature inside the Windows client.</p>
      </div>
    </section>

    <section class="section" style="padding-top: 12px; padding-bottom: 96px;">
      <div class="container">
${FEATURE_GROUPS.map(
  (g) => `        <div class="feat-lst reveal">
          <h3>${g.title}<small>${g.sub}</small></h3>
          <ul class="feat-items">
${g.items
  .map(
    (it) => `            <li>${L(it.icon)}<b>${it.name}</b><span>${it.desc}</span></li>`
  )
  .join("\n")}
          </ul>
        </div>`
).join("\n\n")}
      </div>
    </section>`;

pages.push({
  slug: "features",
  title: "Features",
  desc: "Explore all features of Leitostrap V8.0.0: FFlag Editor, FFlag Hub, Overlay HUD, Lag Switch, HWID Spoofer, 42 themes, and more.",
  body: FEATURES_BODY,
});

/* Documentation page = the wiki, followed by the FAQ */
pages.push({
  slug: "documentation",
  title: "Documentation",
  desc: "All Leitostrap V8.0.0 documentation: welcome, Terms of Service, privacy, antivirus false positives, troubleshooting, and FAQ.",
  body:
    WIKI_BODY +
    "\n" +
    FAQ_BLOCK,
});

/* FAQ page = standalone FAQ linking back to Documentation */
pages.push({
  slug: "faq",
  title: "FAQ",
  desc: "Frequently asked questions for Leitostrap Injector V8.0.0.",
  body: FAQ_BLOCK,
});

/* ---------------------------------------------------------
   Write files
   --------------------------------------------------------- */
const LANGS = ["en", "es", "pt", "fr", "de"];
for (const page of pages) {
  const dir = page.slug ? path.join(__dirname, page.slug) : __dirname;
  fs.mkdirSync(dir, { recursive: true });
  fs.writeFileSync(path.join(dir, "index.html"), shell(page, "", 0), "utf8");
  console.log("written:", page.slug ? page.slug + "/index.html" : "index.html");

  for (const lang of LANGS) {
    const langDir = page.slug ? path.join(__dirname, lang, page.slug) : path.join(__dirname, lang);
    fs.mkdirSync(langDir, { recursive: true });
    let html = shell(page, lang, 1);
    // Keep internal page links inside the current language folder
    const pagePrefix = page.slug ? "../" : "./";
    html = html.replace(
      /(<a\b[^>]*\bhref=")(\.\.?\/)([^"]*)/g,
      (m, before, rel, rest) => {
        if (/^(css|js|preview|logos|assets|Leitostrap|This-is-Leitostrap)/.test(rest)) {
          return m;
        }
        return `${before}${pagePrefix}${rest}`;
      }
    );
    fs.writeFileSync(path.join(langDir, "index.html"), html, "utf8");
  }
}

console.log("done —", pages.length, "pages x", LANGS.length + 1, "routes");
