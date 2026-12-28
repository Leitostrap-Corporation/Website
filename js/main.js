/* Leitostrap — main.js */

(function () {
  "use strict";

  var body = document.body;
  var toggle = document.querySelector(".nav-toggle");
  var menu = document.querySelector(".menu");
  var items = Array.prototype.slice.call(document.querySelectorAll(".menu-item.has-drop"));

  /* ---------- Mobile menu ---------- */
  if (toggle) {
    toggle.addEventListener("click", function () {
      body.classList.toggle("nav-open");
      if (!body.classList.contains("nav-open")) closeAll();
    });
  }

  function closeAll(except) {
    items.forEach(function (item) {
      if (item !== except) item.classList.remove("is-open");
      var t = item.querySelector(".menu-link");
      if (t && item !== except) t.setAttribute("aria-expanded", "false");
    });
  }

  /* ---------- Dropdowns ---------- */
  items.forEach(function (item) {
    var trigger = item.querySelector(".menu-link");
    if (!trigger) return;

    trigger.addEventListener("click", function (e) {
      e.preventDefault();
      var open = item.classList.contains("is-open");
      closeAll(item);
      item.classList.toggle("is-open", !open);
    });

    item.addEventListener("mouseenter", function () {
      if (!item.classList.contains("is-open")) closeAll(item);
    });
  });

  document.addEventListener("click", function (e) {
    if (!e.target.closest(".menu-item")) closeAll();
  });

  document.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeAll();
      body.classList.remove("nav-open");
      if (document.activeElement && document.activeElement.blur) document.activeElement.blur();
    }
  });

  /* ---------- Navbar shadow on scroll ---------- */
  var navbar = document.querySelector(".navbar");
  if (navbar) {
    var navTicking = false;
    var syncNav = function () {
      navbar.classList.toggle("scrolled", window.scrollY > 8);
      navTicking = false;
    };
    syncNav();
    window.addEventListener(
      "scroll",
      function () {
        if (!navTicking) {
          navTicking = true;
          window.requestAnimationFrame(syncNav);
        }
      },
      { passive: true }
    );
  }

  /* Close mobile menu when a link inside is used */
  if (menu) {
    menu.addEventListener("click", function (e) {
      var link = e.target.closest("a");
      if (link) body.classList.remove("nav-open");
    });
  }

  /* ---------- Active link highlighting ---------- */
  var path = window.location.pathname.replace(/\/index\.html$/, "/").replace(/\.html$/, "/");
  if (path.length > 1 && path.slice(-1) !== "/") path += "/";

  document.querySelectorAll(".dropdown a, .menu-link[href], .footer-links a").forEach(function (a) {
    var href = a.getAttribute("href");
    if (!href || href.charAt(0) !== "/") return;
    var target = href.replace(/\.html$/, "/");
    if (target === path || (target !== "/" && path.indexOf(target) === 0)) {
      a.classList.add("is-active");
      var parent = a.closest(".menu-item");
      if (parent) parent.classList.add("is-active");
    }
  });

  /* ---------- FAQ accordion ---------- */
  document.querySelectorAll(".acc-item").forEach(function (item) {
    var btn = item.querySelector(".acc-btn");
    var panel = item.querySelector(".acc-panel");
    if (!btn || !panel) return;

    btn.addEventListener("click", function () {
      var open = item.classList.contains("is-open");

      document.querySelectorAll(".acc-item.is-open").forEach(function (other) {
        if (other !== item) {
          other.classList.remove("is-open");
          other.querySelector(".acc-panel").style.maxHeight = null;
          other.querySelector(".acc-btn").setAttribute("aria-expanded", "false");
        }
      });

      item.classList.toggle("is-open", !open);
      btn.setAttribute("aria-expanded", String(!open));
      panel.style.maxHeight = open ? null : panel.scrollHeight + "px";
    });
  });

  /* ---------- Feature flag switches ---------- */
  document.querySelectorAll(".flag .switch").forEach(function (sw) {
    sw.addEventListener("click", function () {
      var flag = sw.closest(".flag");
      flag.classList.toggle("on");
      var state = flag.querySelector(".state");
      if (state) state.textContent = flag.classList.contains("on") ? "Enabled" : "Disabled";
    });
  });

  /* ---------- Copy buttons ---------- */
  document.querySelectorAll("[data-copy]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      var text = btn.getAttribute("data-copy");
      var done = function () {
        var old = btn.textContent;
        btn.textContent = "Copied!";
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(text).then(done, done);
      } else {
        done();
      }
    });
  });

  /* ---------- Closed-source notice (LeitosWare External) ---------- */
  document.querySelectorAll("[data-closed-source]").forEach(function (btn) {
    btn.addEventListener("click", function () {
      alert(btn.getAttribute("data-closed-source"));
    });
  });

  /* ---------- Reveal on scroll ---------- */
  var revealEls = document.querySelectorAll(".reveal");
  // stagger siblings so groups cascade in instead of popping all at once
  revealEls.forEach(function (el) {
    var parent = el.parentElement;
    if (!parent) return;
    var sibs = Array.prototype.filter.call(parent.children, function (n) {
      return n.classList && n.classList.contains("reveal");
    });
    var idx = sibs.indexOf(el);
    if (idx > 0) el.style.setProperty("--rv-delay", Math.min(idx * 70, 350) + "ms");
  });
  if ("IntersectionObserver" in window && revealEls.length) {
    var io = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
          io.unobserve(entry.target);
        }
      });
    }, { threshold: 0.12 });
    revealEls.forEach(function (el) { io.observe(el); });
  } else {
    revealEls.forEach(function (el) { el.classList.add("visible"); });
  }

  /* ---------- Wiki: in-page navigation + scroll-spy (no search) ---------- */
  var wikiNav = document.getElementById("wiki-nav");
  if (wikiNav) {
    document.querySelectorAll("[data-wiki-link]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        var hash = a.getAttribute("href").split("#")[1] || a.getAttribute("href").split("#")[0];
        var target = hash ? document.getElementById(hash) : null;
        if (target) {
          e.preventDefault();
          target.scrollIntoView({ behavior: "smooth", block: "start" });
          history.replaceState(null, "", location.pathname + "#" + hash);
        }
      });
    });

    // scroll-spy: highlight the visible section in the sidebar
    var articles = Array.prototype.slice.call(document.querySelectorAll(".wiki-article"));
    var syncSpy = function () {
      var offset = 180;
      var current = null;
      articles.forEach(function (art) {
        var top = art.getBoundingClientRect().top;
        if (top - offset <= 0) current = art.id;
      });
      document.querySelectorAll("[data-wiki-link]").forEach(function (a) {
        var hash = a.getAttribute("href").split("#")[1];
        a.classList.toggle("is-current", current !== null && hash === current);
      });
    };
    /* runs straight off the scroll event: the work is a handful of
       getBoundingClientRect calls, cheaper than a frame hitch */
    window.addEventListener("scroll", syncSpy, { passive: true });
    syncSpy();
  }

  /* ---------- Team avatars: resolved live from Discord ---------- */
  /* avatars (and usernames) are fetched from the public lookup, cached for the
     session, with a silent fallback to the built-in default avatar */
  (function () {
    var imgs = document.querySelectorAll("img[data-dc-user]");
    if (!imgs.length) return;
    Array.prototype.forEach.call(imgs, function (img) {
      var id = img.getAttribute("data-dc-user");
      fetch("https://japi.rest/discord/v1/user/" + id)
        .then(function (r) {
          return r.ok ? r.json() : null;
        })
        .then(function (data) {
          var u = data && data.data;
          if (!u) return;
          var card = img.closest(".team-card");
          if (card) {
            // prefer the Discord display name (global name); fall back to the username
            var shown = u.global_name || u.display_name || u.displayName || u.username;
            var label = card.querySelector(".team-meta b");
            if (label && shown) label.textContent = shown;
          }
          if (u.avatarURL) {
            var probe = new Image();
            probe.onload = function () {
              img.src = u.avatarURL;
            };
            probe.onerror = function () {}; // default avatar stays
            probe.src = u.avatarURL;
          }
        })
        .catch(function () {}); // offline or blocked — defaults remain
    });
  })();

  /* ---------- Wiki: sidebar travels through its list while you read ---------- */
  (function () {
    var side = document.querySelector(".wiki-side");
    var main = document.querySelector(".wiki-main");
    if (!side || !main) return;
    var sync = function () {
      var extra = side.scrollHeight - side.clientHeight;
      if (extra <= 2) { side.scrollTop = 0; return; }
      // 0 when the article has not reached the top yet, 1 once it is read
      var top = main.getBoundingClientRect().top;
      var total = Math.max(1, main.offsetHeight - window.innerHeight * 0.55);
      var p = Math.min(1, Math.max(0, (window.innerHeight * 0.35 - top) / total));
      side.scrollTop = extra * p;
    };
    // runs straight off the scroll event: one geometry read per frame is cheap
    // and it keeps working where requestAnimationFrame is throttled
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    sync();
  })();

  /* ---------- Year ---------- */
  document.querySelectorAll("[data-year]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });

  /* =========================================================
     Live data — GitHub (stats + releases) and Discord members
     ========================================================= */
  var GH_OWNER = "Leitostrap-Corporation";
  var GH_CACHE_KEY = "leitostrap.gh.v2";
  var GH_TTL = 15 * 60 * 1000;
  var DISCORD_INVITE = "s6fmYDYRGS";
  var DISCORD_POLL = 60 * 1000;

  function fmtNumber(n) {
    return typeof n === "number" ? n.toLocaleString("en-US") : String(n);
  }

  function setStat(key, value) {
    document.querySelectorAll('[data-stat="' + key + '"]').forEach(function (el) {
      var next = fmtNumber(value);
      if (el.textContent !== next) {
        el.textContent = next;
        el.classList.remove("updated");
        void el.offsetWidth;
        el.classList.add("updated");
        setTimeout(function () { el.classList.remove("updated"); }, 950);
      }
      el.classList.remove("is-loading");
    });
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  function jsIcon(name) {
    var el = document.querySelector('.js-icons [data-icon="' + name + '"]');
    return el ? el.innerHTML : "";
  }

  function fmtDate(value) {
    if (!value) return "";
    var date = new Date(value);
    if (isNaN(date.getTime())) return "";
    return date.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" });
  }

  function excerpt(body, max) {
    if (!body) return "";
    var text = String(body)
      .replace(/```[\s\S]*?```/g, " ")
      .replace(/<!--[\s\S]*?-->/g, " ")
      .replace(/<[^>]+>/g, " ")
      .replace(/!?\[([^\]]*)\]\([^)]*\)/g, "$1")
      .replace(/[#>*_`~]+/g, " ")
      .replace(/-{3,}/g, " ")
      .replace(/[\u25A0-\u25FF\u2600-\u27BF\u2B00-\u2BFF\uFE0F\u{1F000}-\u{1FAFF}]/gu, " ")
      .replace(/(?:^|\s)[-•]\s+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    if (text.length <= max) return text;
    return text.slice(0, max).replace(/\s+\S*$/, "") + "…";
  }

  function parseJson(text) {
    try { return JSON.parse(text); } catch (err) { /* fall through */ }
    var match = String(text).match(/\[[\s\S]*\]|\{[\s\S]*\}/);
    if (match) return JSON.parse(match[0]);
    throw new Error("bad payload");
  }

  /* Direct call first, then public proxies (avoids the 60 req/h
     unauthenticated limit that kicks in when the IP is rate limited). */
  function ghGet(url, step) {
    step = step || 0;
    var sources = [
      function () {
        return fetch(url, { headers: { Accept: "application/vnd.github+json" } }).then(function (res) {
          if (!res.ok) throw new Error("GitHub " + res.status);
          return res.text();
        });
      },
      function () {
        return fetch("https://r.jina.ai/" + url).then(function (res) {
          if (!res.ok) throw new Error("proxy " + res.status);
          return res.text();
        });
      },
      function () {
        return fetch("https://api.allorigins.win/raw?url=" + encodeURIComponent(url)).then(function (res) {
          if (!res.ok) throw new Error("proxy " + res.status);
          return res.text();
        });
      }
    ];

    if (step >= sources.length) return Promise.reject(new Error("all sources failed"));
    return sources[step]()
      .then(parseJson)
      .catch(function () { return ghGet(url, step + 1); });
  }

  function readCache() {
    try {
      var raw = localStorage.getItem(GH_CACHE_KEY);
      if (!raw) return null;
      var parsed = JSON.parse(raw);
      if (parsed && parsed.data && Date.now() - parsed.t < GH_TTL) return parsed.data;
    } catch (err) { /* ignore */ }
    return null;
  }

  function writeCache(data) {
    try {
      localStorage.setItem(GH_CACHE_KEY, JSON.stringify({ t: Date.now(), data: data }));
    } catch (err) { /* ignore */ }
  }

  function releaseBoxes() {
    return Array.prototype.slice.call(document.querySelectorAll(".timeline[data-live]"));
  }

  /* Minimal markdown-ish renderer for the full changelogs on
     /update-logs/ — headings stripped, bullets → list, ** → b. */
  function formatNotes(body) {
    if (!body) return "";
    var lines = String(body).replace(/\r/g, "").split("\n");
    var html = "";
    var inList = false;
    var inline = function (s) {
      return escapeHtml(s)
        .replace(/^#{1,6}\s*/, "")
        .replace(/\*\*([^*]+)\*\*/g, "<b>$1</b>")
        .replace(/`([^`]+)`/g, "<code>$1</code>");
    };
    lines.forEach(function (line) {
      var t = line.trim();
      if (!t) {
        if (inList) { html += "</ul>"; inList = false; }
        return;
      }
      var bullet = t.replace(/^[-*+]\s+/, "");
      if (bullet !== t) {
        if (!inList) { html += "<ul>"; inList = true; }
        html += "<li>" + inline(bullet) + "</li>";
      } else {
        if (inList) { html += "</ul>"; inList = false; }
        html += "<p>" + inline(t) + "</p>";
      }
    });
    if (inList) html += "</ul>";
    return html;
  }

  function renderReleases(list) {
    var boxes = releaseBoxes();
    if (!boxes.length || !list || !list.length) return;

    var sorted = list.slice().sort(function (a, b) {
      return new Date(b.date || 0) - new Date(a.date || 0);
    });

    boxes.forEach(function (box) {
      var full = box.hasAttribute("data-full");
      var count = parseInt(box.getAttribute("data-count"), 10) || 6;
      var top = sorted.slice(0, count);

      box.innerHTML = top.map(function (rel, i) {
        var badge = rel.pre
          ? '<span class="tag pre">Pre-release</span>'
          : (i === 0 ? '<span class="tag">Latest</span>' : '<span class="tag muted">Release</span>');
        var notes;
        if (full) {
          notes = rel.body ? '<div class="release-notes">' + formatNotes(rel.body) + "</div>" : "";
        } else {
          var brief = excerpt(rel.body, 170);
          notes = brief ? '<p class="release-excerpt">' + escapeHtml(brief) + "</p>" : "";
        }
        return (
          '<article class="release reveal visible">' +
            '<div class="release-head">' +
              "<h3>" + escapeHtml(rel.name || rel.tag) + "</h3>" +
              badge +
              '<span class="date">' + escapeHtml(fmtDate(rel.date)) + "</span>" +
            "</div>" +
            '<div class="release-sub">' +
              '<span class="repo">' + jsIcon("folder-git-2") + escapeHtml(rel.repo) + "</span>" +
              (rel.tag ? "<code>" + escapeHtml(rel.tag) + "</code>" : "") +
              '<span class="assets">' + jsIcon("package-check") + rel.assets +
                (rel.assets === 1 ? " asset · " : " assets · ") + fmtNumber(rel.assetDl) + " downloads</span>" +
              '<a href="' + escapeHtml(rel.url) + '" target="_blank" rel="noopener">GitHub' +
                jsIcon("external-link") + "</a>" +
            "</div>" +
            notes +
          "</article>"
        );
      }).join("");
    });
  }

  function applyGitHub(data) {
    if (typeof data.stars === "number") setStat("stars", data.stars);
    if (typeof data.downloads === "number") setStat("downloads", data.downloads);
    if (typeof data.repos === "number") setStat("repos", data.repos);
    if (typeof data.releases === "number") setStat("releases", data.releases);
    if (data.list) renderReleases(data.list);
  }

  function releaseFallback() {
    releaseBoxes().forEach(function (box) {
      box.innerHTML =
        '<article class="release release-error">Could not reach the GitHub API right now — ' +
        '<a href="https://github.com/Leitostrap-Corporation" target="_blank" rel="noopener">open the releases on GitHub</a>.</article>';
    });
  }

  function loadGitHub() {
    var cached = readCache();
    if (cached) {
      applyGitHub(cached);
      return Promise.resolve(cached);
    }

    return ghGet("https://api.github.com/users/" + GH_OWNER + "/repos?per_page=100")
      .then(function (repos) {
        var stars = 0;
        var downloads = 0;
        var failed = 0;
        var list = [];

        var jobs = repos.map(function (repo) {
          stars += repo.stargazers_count || 0;
          return ghGet(
            "https://api.github.com/repos/" + GH_OWNER + "/" + repo.name + "/releases?per_page=100"
          )
            .then(function (releases) {
              releases.forEach(function (rel) {
                if (rel.draft) return;
                var assetDl = 0;
                (rel.assets || []).forEach(function (asset) {
                  assetDl += asset.download_count || 0;
                });
                downloads += assetDl;
                list.push({
                  repo: repo.name,
                  tag: rel.tag_name || "",
                  name: rel.name || rel.tag_name || repo.name,
                  pre: !!rel.prerelease,
                  date: rel.published_at || rel.created_at,
                  url: rel.html_url,
                  body: rel.body || "",
                  assets: (rel.assets || []).length,
                  assetDl: assetDl
                });
              });
            })
            .catch(function () { failed += 1; });
        });

        return Promise.all(jobs).then(function () {
          var complete = failed === 0;
          var data = {
            stars: stars,
            downloads: complete ? downloads : null,
            repos: repos.length,
            releases: complete ? list.length : null,
            partial: !complete,
            list: list
          };
          writeCache(data);
          applyGitHub(data);
          if (!list.length) releaseFallback();
          return data;
        });
      })
      .catch(function () {
        releaseFallback();
        return null;
      });
  }

  function loadDiscord() {
    var api = "https://discord.com/api/v10/invites/" + DISCORD_INVITE + "?with_counts=true";
    var proxies = [
      "https://r.jina.ai/" + api,
      "https://api.allorigins.win/raw?url=" + encodeURIComponent(api)
    ];

    function attempt(i) {
      if (i >= proxies.length) return Promise.reject(new Error("discord unavailable"));
      return fetch(proxies[i])
        .then(function (res) {
          if (!res.ok) throw new Error("HTTP " + res.status);
          return res.text();
        })
        .then(function (text) {
          var match = text.match(/\{[\s\S]*\}/);
          if (!match) throw new Error("bad payload");
          var json = JSON.parse(match[0]);
          if (!json.approximate_member_count) throw new Error("no member count");
          setStat("members", json.approximate_member_count);
          if (typeof json.approximate_presence_count === "number") {
            document.querySelectorAll('[data-stat="members"]').forEach(function (el) {
              el.title = json.approximate_presence_count + " online now";
            });
          }
          return json;
        })
        .catch(function () {
          return attempt(i + 1);
        });
    }

    return attempt(0);
  }

  /* Live GitHub meta for each project row (/download/): latest tag,
     star count and last push. The static values baked into the HTML
     stay visible whenever the API is unreachable. */
  function relTime(iso) {
    var diff = Date.now() - new Date(iso).getTime();
    if (isNaN(diff)) return "";
    var min = Math.round(diff / 60000);
    if (min < 1) return "just now";
    if (min < 60) return min + " min ago";
    var h = Math.round(min / 60);
    if (h < 24) return h + (h === 1 ? " hour ago" : " hours ago");
    var d = Math.round(h / 24);
    if (d < 31) return d + (d === 1 ? " day ago" : " days ago");
    var mo = Math.round(d / 30);
    if (mo < 12) return mo + (mo === 1 ? " month ago" : " months ago");
    var y = Math.max(1, Math.round(mo / 12));
    return y + (y === 1 ? " year ago" : " years ago");
  }

  function loadProjectMeta() {
    var attrs = ["data-repo-tag", "data-repo-stars", "data-repo-pushed"];
    var repos = {};

    attrs.forEach(function (attr) {
      Array.prototype.forEach.call(document.querySelectorAll("[" + attr + "]"), function (el) {
        var repo = el.getAttribute(attr);
        if (repo) repos[repo] = 1;
      });
    });

    Object.keys(repos).forEach(function (repo) {
      function put(attr, value) {
        if (!value) return;
        Array.prototype.forEach.call(document.querySelectorAll('[' + attr + '="' + repo + '"]'), function (el) {
          if (el.textContent !== value) el.textContent = value;
        });
      }

      ghGet("https://api.github.com/repos/" + GH_OWNER + "/" + repo + "/tags?per_page=1")
        .then(function (tags) {
          if (tags && tags[0] && tags[0].name) put("data-repo-tag", tags[0].name);
        })
        .catch(function () {
          /* keep the static fallback tag baked into the HTML */
        });

      ghGet("https://api.github.com/repos/" + GH_OWNER + "/" + repo)
        .then(function (data) {
          if (!data || data.message || typeof data.stargazers_count !== "number") return;
          put("data-repo-stars", data.stargazers_count.toLocaleString());
          put("data-repo-pushed", relTime(data.pushed_at));
        })
        .catch(function () {
          /* keep the static fallbacks baked into the HTML */
        });
    });
  }

  /* =========================================================
     Supabase — Reviews (feedbacks) + Community FFlags (fflags)
     Config comes from window.SUPABASE_CONFIG (build.js injects
     the Netlify env vars). Only the publishable key is used.
     ========================================================= */
  var SUPA = window.SUPABASE_CONFIG || {
    url: "https://docxipyxjnccykwaxqxu.supabase.co",
    key: "sb_publishable_bUmXZdsOwvdXtSxF_A69mQ_xPpp2sRR"
  };

  function supa(path, opts) {
    opts = opts || {};
    var headers = {
      apikey: SUPA.key,
      Authorization: "Bearer " + SUPA.key,
      "Content-Type": "application/json"
    };
    Object.keys(opts.headers || {}).forEach(function (k) {
      headers[k] = opts.headers[k];
    });
    return fetch(SUPA.url + "/rest/v1/" + path, {
      method: opts.method || "GET",
      headers: headers,
      body: opts.body
    }).then(function (res) {
      if (!res.ok) {
        /* surface the message raised by a SQL trigger / check constraint */
        return res.text().then(function (t) {
          var msg = "";
          try { msg = JSON.parse(t).message || ""; } catch (e) { msg = ""; }
          var err = new Error(msg || "Supabase " + res.status);
          err.status = res.status;
          throw err;
        });
      }
      return res.status === 204 ? null : res.json();
    });
  }

  /* =========================================================
     Moderation — profanity filter, 10-minute cooldown and
     length limits shared by reviews and flags.
     The same rules exist as SQL triggers (see supabase.sql);
     the client copy only gives a nicer, instant message.
     ========================================================= */
  var COOLDOWN_MS = 10 * 60 * 1000;

  var BAD_WORDS = [
    "nigger", "nigga", "nigg3r", "faggot", "fagtard", "retard", "rape", "rapist",
    "pornhub", "porn", "porno", "sex", "cum", "shit", "fuck", "fucking", "bitch",
    "cunt", "whore", "slut", "asshole", "dick", "cock", "pussy", "bastard",
    "hitler", "pedo", "pedophile", "penis", "vagina", "orgasm", "incest",
    "masturbat", "bestiality", "beastiality", "killyou", "kill yourself"
  ];

  /* lowercase, strip punctuation, collapse repeated letters so
     "niggger" / "NIGGER!!" / "n i g g e r" all normalise alike */
  function normText(s) {
    return (
      " " +
      String(s || "")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, " ")
        .replace(/(.)\1+/g, "$1")
        .trim() +
      " "
    );
  }

  function findBadWord(text) {
    var hay = normText(text);
    for (var i = 0; i < BAD_WORDS.length; i++) {
      var w = normText(BAD_WORDS[i]).trim();
      if (!w) continue;
      /* short words must match a whole token, longer ones a word start */
      var hit = w.length < 4 ? hay.indexOf(" " + w + " ") !== -1 : hay.indexOf(" " + w) !== -1;
      if (hit) return BAD_WORDS[i];
    }
    return null;
  }

  function clientId() {
    var id = null;
    try { id = localStorage.getItem("leitostrap:cid"); } catch (e) { id = null; }
    if (!id) {
      id = "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function (c) {
        var r = (Math.random() * 16) | 0;
        var v = c === "x" ? r : (r & 0x3) | 0x8;
        return v.toString(16);
      });
      try { localStorage.setItem("leitostrap:cid", id); } catch (e) { /* private mode */ }
    }
    return id;
  }

  function cooldownLeft(kind) {
    var last = 0;
    try { last = Number(localStorage.getItem("leitostrap:post:" + kind) || 0); } catch (e) { last = 0; }
    var left = COOLDOWN_MS - (Date.now() - last);
    return left > 0 ? left : 0;
  }

  function markPosted(kind) {
    try { localStorage.setItem("leitostrap:post:" + kind, String(Date.now())); } catch (e) { /* private mode */ }
  }

  function humanWait(ms) {
    var m = Math.ceil(ms / 60000);
    return m <= 1 ? "a minute" : m + " minutes";
  }

  /* returns "" when everything is fine, otherwise the message to show */
  function checkSubmission(kind, parts) {
    var text = parts.join(" ");
    if (findBadWord(text)) return "Please keep it friendly — that word isn't allowed.";
    var left = cooldownLeft(kind);
    if (left) return "Slow down — you can post again in " + humanWait(left) + ".";
    return "";
  }

  /* server-side messages come through as-is, everything else falls back */
  function moderationError(err, fallback) {
    if (err && err.message && err.message.indexOf("Supabase") !== 0) return err.message;
    return fallback;
  }

  function starStr(n) {
    var s = "";
    for (var i = 1; i <= 5; i++) s += i <= n ? "\u2605" : "\u2606";
    return s;
  }

  /* ---------- Reviews ---------- */
  var reviewRows = [];

  function reviewCard(r) {
    var rating = Math.min(5, Math.max(1, Math.round(Number(r.rating) || 5)));
    var name = String(r.name || "Anonymous").trim() || "Anonymous";
    /* Only accept a real http(s) URL or a data-URI whose base64 payload
       actually decodes — a truncated one throws ERR_INVALID_URL. */
    var av = String(r.avatar || "").trim();
    var avOk = false;
    if (/^https?:\/\//i.test(av)) {
      avOk = true;
    } else {
      var am = av.match(/^data:image\/[a-z0-9.+-]+;base64,([\s\S]*)$/i);
      if (am && am[1].length > 100) {
        try { atob(am[1].replace(/\s/g, "")); avOk = true; } catch (e) { avOk = false; }
      }
    }
    var avatar = avOk
      ? '<span class="avatar"><img src="' + escapeHtml(av) + '" alt=""></span>'
      : '<span class="avatar">' + escapeHtml(name.charAt(0).toUpperCase()) + "</span>";
    return (
      '<div class="review reveal visible">' +
        '<div class="stars" aria-label="' + rating + ' out of 5">' + starStr(rating) + "</div>" +
        '<p>"' + escapeHtml(r.text || "") + '"</p>' +
        '<div class="reviewer">' + avatar +
          "<div><b>" + escapeHtml(name) + "</b><span>" +
          escapeHtml(fmtDate(r.created_at)) + "</span></div>" +
        "</div>" +
      "</div>"
    );
  }

  function reviewStats() {
    var count = reviewRows.length;
    if (!count) return;
    var sum = 0;
    var good = 0;
    reviewRows.forEach(function (r) {
      var v = Math.min(5, Math.max(0, Number(r.rating) || 5));
      sum += v;
      if (v >= 4) good += 1;
    });
    var put = function (key, text) {
      var el = document.querySelector('[data-review="' + key + '"]');
      if (el) el.textContent = text;
    };
    put("avg", (sum / count).toFixed(1) + "/5");
    put("count", fmtNumber(count));
    put("recommend", Math.round((good / count) * 100) + "%");
  }

  /* Seamless auto-scrolling loop: the track is duplicated until it is at
     least twice the viewport wide, then translated -50% forever. Clones are
     tagged [data-clone] so a rebuild (new review posted) can strip them. */
  function setupMarquee(box) {
    if (!box || !box.hasAttribute("data-marquee")) return;
    Array.prototype.forEach.call(box.querySelectorAll("[data-clone]"), function (el) {
      if (el.parentNode) el.parentNode.removeChild(el);
    });
    var orig = box.children.length;
    if (!orig) return;
    var set = "";
    for (var i = 0; i < orig; i++) set += box.children[i].outerHTML;
    var first = box.firstElementChild;
    var w = first ? first.getBoundingClientRect().width + 20 : 360;
    if (!w || w < 40) w = 360;
    var view = (box.parentElement && box.parentElement.clientWidth) || 1200;
    var reps = Math.max(1, Math.ceil((view * 1.25) / (w * orig)));
    var half = "";
    for (var r = 0; r < reps; r++) half += set;
    box.insertAdjacentHTML("beforeend", half + half);
    for (var j = orig; j < box.children.length; j++) box.children[j].setAttribute("data-clone", "");
    var total = box.scrollWidth || w * orig * reps * 2;
    box.style.animationDuration = Math.max(24, Math.round(total / 2 / 55)) + "s";
  }

  function loadReviews() {
    var box = document.getElementById("reviews-list");
    if (!box) return;
    supa("feedbacks?select=*&order=created_at.desc&limit=60")
      .then(function (rows) {
        reviewRows = rows || [];
        if (!reviewRows.length) {
          box.innerHTML = '<p class="empty-note">No reviews yet — be the first to write one.</p>';
          return;
        }
        box.innerHTML = reviewRows.map(reviewCard).join("");
        reviewStats();
        setupMarquee(box);
      })
      .catch(function () {
        box.innerHTML = '<p class="empty-note">Reviews could not be loaded right now — refresh to try again.</p>';
      });
  }

  function initReviewForm() {
    var form = document.getElementById("review-form");
    if (!form) return;
    var picker = document.getElementById("star-picker");
    var msg = document.getElementById("review-msg");
    var submit = document.getElementById("rf-submit");
    var rating = 5;

    var paint = function () {
      Array.prototype.forEach.call(picker.querySelectorAll(".star"), function (st) {
        st.classList.toggle("is-on", Number(st.getAttribute("data-value")) <= rating);
      });
    };

    picker.addEventListener("click", function (e) {
      var st = e.target.closest(".star");
      if (!st) return;
      rating = Number(st.getAttribute("data-value")) || 5;
      paint();
    });

    var say = function (text, ok) {
      if (!msg) return;
      msg.textContent = text;
      msg.classList.toggle("err", !ok);
      msg.classList.toggle("ok", !!ok);
    };

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("rf-name").value.trim();
      var text = document.getElementById("rf-text").value.trim();
      if (!name || !text) {
        say("Please add your name and a few words.", false);
        return;
      }
      if (name.length > 40 || text.length > 600) {
        say("Name up to 40 characters and the review up to 600.", false);
        return;
      }
      var blocked = checkSubmission("review", [name, text]);
      if (blocked) {
        say(blocked, false);
        return;
      }
      submit.disabled = true;
      say("Posting…", true);
      supa("feedbacks", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          name: name.slice(0, 40),
          text: text.slice(0, 600),
          rating: rating,
          avatar: "",
          client_id: clientId(),
        }),
      })
        .then(function (rows) {
          var row = rows && rows[0]
            ? rows[0]
            : { name: name, text: text, rating: rating, created_at: new Date().toISOString() };
          reviewRows.unshift(row);
          var box = document.getElementById("reviews-list");
          if (box) {
            if (box.querySelector(".empty-note")) box.innerHTML = "";
            box.insertAdjacentHTML("afterbegin", reviewCard(row));
            setupMarquee(box);
          }
          reviewStats();
          markPosted("review");
          form.reset();
          rating = 5;
          paint();
          say("Thanks! Your review is live.", true);
        })
        .catch(function (err) {
          say(moderationError(err, "Could not post the review right now — please try again."), false);
        })
        .then(function () {
          submit.disabled = false;
        });
    });
  }

  /* Shared search + tag-chip filtering for the horizontal list
     (Community FastFlags). */
  function applyListFilter(listId) {
    var box = document.getElementById(listId);
    if (!box) return;
    var search = document.querySelector('[data-search-for="' + listId + '"]');
    var q = search ? String(search.value || "").toLowerCase().trim() : "";
    var bar = document.querySelector('[data-tag-bar="' + listId + '"]');
    var chip = bar ? bar.querySelector(".tag-chip.is-on") : null;
    var tag = chip ? String(chip.getAttribute("data-tag") || "all").toLowerCase() : "all";
    Array.prototype.forEach.call(box.querySelectorAll("[data-search]"), function (el) {
      var text = String(el.getAttribute("data-search") || "").toLowerCase();
      var ok = (!q || text.indexOf(q) !== -1) && (tag === "all" || text.indexOf(tag) !== -1);
      el.style.display = ok ? "" : "none";
    });
  }

  function initListFilters() {
    document.addEventListener("input", function (e) {
      var t = e.target;
      var id = t && t.getAttribute ? t.getAttribute("data-search-for") : null;
      if (id) applyListFilter(id);
    });
    document.addEventListener("click", function (e) {
      if (!e.target || !e.target.closest) return;
      var chip = e.target.closest(".tag-chip");
      if (!chip) return;
      var bar = chip.parentElement;
      var listId = bar ? bar.getAttribute("data-tag-bar") : null;
      if (!listId) return;
      Array.prototype.forEach.call(bar.querySelectorAll(".tag-chip"), function (c) {
        c.classList.toggle("is-on", c === chip);
      });
      applyListFilter(listId);
    });
  }

  /* ---------- Submit overlays (+ buttons) ---------- */
  function closeOverlays() {
    Array.prototype.forEach.call(document.querySelectorAll('.comm-overlay[aria-hidden="false"]'), function (ov) {
      ov.setAttribute("aria-hidden", "true");
    });
    document.body.classList.remove("overlay-open");
  }

  function initOverlays() {
    document.addEventListener("click", function (e) {
      if (!e.target || !e.target.closest) return;
      var open = e.target.closest("[data-open-overlay]");
      if (open) {
        var ov = document.getElementById(open.getAttribute("data-open-overlay"));
        if (!ov) return;
        closeOverlays();
        ov.setAttribute("aria-hidden", "false");
        document.body.classList.add("overlay-open");
        var field = ov.querySelector("input, textarea");
        if (field && field.focus) field.focus();
        return;
      }
      if (e.target.closest("[data-close-overlay]") || e.target.classList.contains("comm-overlay")) closeOverlays();
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape") closeOverlays();
    });
  }

  function initFlagForm() {
    var form = document.getElementById("fflag-form");
    if (!form || form.dataset.bound) return;
    form.dataset.bound = "1";
    var msg = document.getElementById("fflag-msg");
    var submit = document.getElementById("ff-submit");
    var fileInput = document.getElementById("ff-import");
    if (fileInput) {
      fileInput.addEventListener("change", function () {
        var file = fileInput.files && fileInput.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
          document.getElementById("ff-json").value = String(reader.result || "");
          say("Loaded " + file.name + " — review it and submit.", true);
        };
        reader.onerror = function () { say("Could not read that file.", false); };
        reader.readAsText(file);
        fileInput.value = "";
      });
    }
    var say = function (text, ok) {
      if (!msg) return;
      msg.textContent = text;
      msg.classList.toggle("err", !ok);
      msg.classList.toggle("ok", !!ok);
    };
    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var name = document.getElementById("ff-name").value.trim();
      var author = document.getElementById("ff-author").value.trim();
      var desc = document.getElementById("ff-desc").value.trim();
      var json = document.getElementById("ff-json").value.trim();
      var tagsRaw = document.getElementById("ff-tags").value.trim();
      if (!name || !author || !desc || !json) {
        say("Please fill in the flag name, JSON value, description and your name.", false);
        return;
      }
      if (name.length > 120 || author.length > 40 || desc.length > 600) {
        say("Name 120, your name 40 and the description 600 characters max.", false);
        return;
      }
      if (json.length > 20000) {
        say("JSON too big — 20,000 characters max, split it into smaller flags.", false);
        return;
      }
      var parsed = null;
      try { parsed = JSON.parse(json); } catch (err) { parsed = null; }
      if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
        say("That is not a valid JSON object — it has to look like { \"FlagName\": value }.", false);
        return;
      }
      var tags = tagsRaw ? tagsRaw.split(",").map(function (t) { return t.trim(); }).filter(Boolean) : [];
      if (tags.length > 6 || tags.some(function (t) { return t.length > 24; })) {
        say("Up to 6 tags, 24 characters each.", false);
        return;
      }
      var blocked = checkSubmission("flag", [name, author, desc, tags.join(" "), json]);
      if (blocked) {
        say(blocked, false);
        return;
      }
      submit.disabled = true;
      say("Submitting…", true);
      supa("fflags", {
        method: "POST",
        headers: { Prefer: "return=representation" },
        body: JSON.stringify({
          name: name.slice(0, 120),
          author_name: author.slice(0, 40),
          description: desc.slice(0, 600),
          json_data: json,
          tags: tags,
          downloads: 0,
          client_id: clientId(),
        })
      })
        .then(function (rows) {
          form.reset();
          var row = rows && rows[0]
            ? rows[0]
            : { name: name, author_name: author, description: desc, json_data: json, tags: tags, downloads: 0, id: "local" };
          var box = document.getElementById("fflags-list");
          if (box) {
            if (box.querySelector(".empty-note")) box.innerHTML = "";
            box.insertAdjacentHTML("afterbegin", flagCard(row));
          }
          markPosted("flag");
          say("Thanks! Your flag is live.", true);
        })
        .catch(function (err) {
          say(moderationError(err, "Could not submit the flag right now — please try again."), false);
        })
        .then(function () {
          submit.disabled = false;
        });
    });
  }

  /* ---------- Community FFlags ---------- */
  function flagCard(f) {
    var name = f.name || "Unnamed flag";
    var author = String(f.author_name || "Anonymous").trim() || "Anonymous";
    var dl = typeof f.downloads === "number" ? f.downloads : 0;
    var tags = (f.tags || []).map(function (t) {
      return '<span class="flag-tag">' + escapeHtml(String(t)) + "</span>";
    }).join("");
    var shot = "";
    var prevRaw = String(f.preview_image || "").trim();
    // Accept a real http(s) URL, or an image data-URI whose base64 payload
    // actually decodes (atob). A truncated/malformed base64 would otherwise
    // throw net::ERR_INVALID_URL when the browser tries to fetch it.
    var prevOk = false;
    if (/^https?:\/\//i.test(prevRaw)) {
      prevOk = true;
    } else {
      var m = prevRaw.match(/^data:image\/[a-z0-9.+-]+;base64,([\s\S]*)$/i);
      if (m && m[1].length > 100) {
        try { atob(m[1].replace(/\s/g, "")); prevOk = true; } catch (e) { prevOk = false; }
      }
    }
    if (prevOk) {
      shot = '<img class="flag-shot" src="' + escapeHtml(prevRaw) + '" alt="" loading="lazy" onerror="this.remove()">';
    }
    var json = f.json_data || "";
    return (
      '<div class="flag reveal visible" data-flag="' + escapeHtml(String(f.id)) + '" data-search="' + escapeHtml((name + " " + author + " " + (f.tags || []).join(" ") + " " + (f.description || ""))) + '">' +
        '<div class="info">' +
          "<b>" + escapeHtml(name) + "</b>" +
          (f.description ? "<p>" + escapeHtml(f.description) + "</p>" : "") +
          '<div class="flag-meta">' +
            '<span class="fm-author"><span class="avatar-sm">' +
              escapeHtml(author.charAt(0).toUpperCase()) + "</span>" + escapeHtml(author) + "</span>" +
            tags +
            '<span class="fm-dl" data-dl>' + fmtNumber(dl) + " downloads</span>" +
          "</div>" +
          (json
            ? '<details class="flag-json"><summary>View JSON</summary><pre>' + escapeHtml(json) + "</pre></details>"
            : "") +
        "</div>" +
        shot +          (json
            ? '<div class="flag-actions">' +
                '<button type="button" class="btn btn-ghost" data-copy-flag><svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="9" y="9" width="13" height="13" rx="2" ry="2"/><path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/></svg>Copy</button>' +
                '<button type="button" class="btn btn-ghost" data-download-flag><svg class="lucide" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>Download</button>' +
              "</div>"
            : "") +
      "</div>"
    );
  }

  function loadFlags() {
    var box = document.getElementById("fflags-list");
    if (!box) return;
    supa("fflags?select=*&order=created_at.desc&limit=60")
      .then(function (rows) {
        if (!rows || !rows.length) {
          box.innerHTML = '<p class="empty-note">No community flags yet — propose one on Discord.</p>';
          return;
        }
        box.innerHTML = rows.map(flagCard).join("");
      })
      .catch(function () {
        box.innerHTML = '<p class="empty-note">Flags could not be loaded right now — refresh to try again.</p>';
      });
  }

  function initFlagCopy() {
    var box = document.getElementById("fflags-list");
    if (!box) return;
    var bump = function (row) {
      var dlEl = row.querySelector("[data-dl]");
      if (!dlEl) return;
      var next = (parseInt((dlEl.textContent || "").replace(/[^\d]/g, ""), 10) || 0) + 1;
      dlEl.textContent = fmtNumber(next) + " downloads";
      supa("fflags?id=eq." + encodeURIComponent(row.getAttribute("data-flag")), {
        method: "PATCH",
        headers: { Prefer: "return=minimal" },
        body: JSON.stringify({ downloads: next })
      }).catch(function () { /* the count simply stays local */ });
    };
    box.addEventListener("click", function (e) {
      var dlBtn = e.target.closest("[data-download-flag]");
      if (dlBtn) {
        var dlRow = dlBtn.closest(".flag");
        var dlPre = dlRow ? dlRow.querySelector(".flag-json pre") : null;
        if (!dlPre) return;
        var name = ((dlRow.querySelector(".info b") || {}).textContent || "flag").trim().replace(/[^a-z0-9]+/gi, "-").replace(/^-+|-+$/g, "").toLowerCase() || "flag";
        var blob = new Blob([dlPre.textContent], { type: "application/json" });
        var url = URL.createObjectURL(blob);
        var a = document.createElement("a");
        a.href = url;
        a.download = name + ".json";
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 4000);
        var oldDl = dlBtn.textContent;
        dlBtn.textContent = "Saved!";
        bump(dlRow);
        setTimeout(function () { dlBtn.textContent = oldDl; }, 1600);
        return;
      }
      var btn = e.target.closest("[data-copy-flag]");
      if (!btn) return;
      var row = btn.closest(".flag");
      var pre = row ? row.querySelector(".flag-json pre") : null;
      if (!pre) return;
      var json = pre.textContent;
      var done = function () {
        var old = btn.textContent;
        btn.textContent = "Copied!";
        bump(row);
        setTimeout(function () { btn.textContent = old; }, 1600);
      };
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(json).then(done, done);
      } else {
        var ta = document.createElement("textarea");
        ta.value = json;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (err) { /* ignore */ }
        document.body.removeChild(ta);
        done();
      }
    });
  }

    /* ---------- Download page — "Downloading..." overlay ----------
     Clicking the Download button opens a progress screen and then
     starts the real download of Leitostrap.exe. Without JS the plain
     link still works. */
  (function () {
    var overlay = document.querySelector("[data-download-overlay]");
    var trigger = document.querySelector("[data-download-now]");
    var mainSection = document.querySelector(".dl-rework");
    if (!overlay || !trigger) return;

    var bar = overlay.querySelector("[data-download-bar]");
    var closeBtn = overlay.querySelector("[data-download-close]");
    var DURATION = 2200;

    function closeOverlay() {
      overlay.classList.remove("is-open");
      overlay.setAttribute("aria-hidden", "true");
      if (mainSection) mainSection.classList.remove("is-hidden");
    }

    if (closeBtn) {
      closeBtn.addEventListener("click", closeOverlay);
    }

    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && overlay.classList.contains("is-open")) closeOverlay();
    });

    trigger.addEventListener("click", function (e) {
      var url = trigger.getAttribute("href");
      if (!url) return;
      e.preventDefault();

      if (mainSection) mainSection.classList.add("is-hidden");
      overlay.classList.add("is-open");
      overlay.setAttribute("aria-hidden", "false");
      window.scrollTo({ top: 0, behavior: "smooth" });

      if (bar) {
        bar.style.transition = "none";
        bar.style.width = "0%";
        void bar.offsetWidth;
        bar.style.transition = "width " + DURATION + "ms linear";
        bar.style.width = "100%";
      }

      window.location.href = url;
    });
  })();

  /* ---------- OS detection on /download/ (maps Windows/Linux/macOS/Android to Windows build for now) ---------- */
  (function () {
    var el = document.querySelector("[data-os-label]");
    if (!el) return;
    var ua = (navigator.userAgent || "").toLowerCase();
    var plat = ((navigator.userAgentData && navigator.userAgentData.platform) || navigator.platform || "").toLowerCase();
    var detected = "Windows";
    if (/android/.test(ua)) detected = "Android";
    else if (/mac|iphone|ipad|ipod/.test(plat + " " + ua)) detected = "macOS";
    else if (/linux/.test(plat + " " + ua)) detected = "Linux";
    el.setAttribute("data-detected-os", detected);
    el.textContent = "WINDOWS APP";
  })();

  /* ---------- Multi-language auto-translation (/en, /es, /pt, /fr, /de) ---------- */
  (function () {
    var SUPPORTED = ["en", "es", "pt", "fr", "de"];
    var segMatch = location.pathname.match(/^(.*?)(\/(en|es|pt|fr|de))(\/.*|$)/);
    var siteBase = "";
    var iconEl = document.querySelector('link[rel="icon"]');
    if (iconEl) {
      try {
        var resolved = new URL(iconEl.getAttribute("href"), location.href).pathname;
        siteBase = resolved.replace(/\/Leitostrap\.ico$/, "");
      } catch (e) {}
    }
    var relPath = location.pathname.indexOf(siteBase) === 0 ? location.pathname.slice(siteBase.length) : location.pathname;
    var pathMatch = relPath.match(/^\/(en|es|pt|fr|de)(?=\/|$)/);
    var saved = "";
    try { saved = localStorage.getItem("leito_lang") || ""; } catch (e) {}
    var navLang = (navigator.language || "en").slice(0, 2).toLowerCase();
    var lang = pathMatch ? pathMatch[1] : (SUPPORTED.indexOf(saved) >= 0 ? saved : (SUPPORTED.indexOf(navLang) >= 0 ? navLang : "en"));

    var DICT = {
      es: {
        "Products": "Productos",
        "Features": "Funciones",
        "Community": "Comunidad",
        "Download": "Descargar",
        "Documentation": "Documentación",
        "Terms of Service": "Términos de servicio",
        "Guide": "Guía",
        "Reviews": "Reseñas",
        "Community FFlags": "FFlags de la comunidad",
        "An app built for Roblox, featuring customization and optimization": "Una app creada para Roblox, con personalización y optimización",
        "Everything you can imagine doing in Roblox, you can do with Leitostrap.": "Todo lo que imaginas hacer en Roblox, lo puedes hacer con Leitostrap.",
        "Download Now": "Descargar ahora",
        "Read the docs": "Leer documentación",
        "Total Downloads": "Descargas totales",
        "In the Discord": "En Discord",
        "Support": "Soporte",
        "Apply your FFlags directly in Roblox": "Aplica tus FFlags directamente en Roblox",
        "Edit, inject, and manage FastFlags live inside Roblox memory with a clean table editor and instant JSON presets.": "Edita, inyecta y administra FastFlags en vivo dentro de la memoria de Roblox con un editor limpio y presets JSON instantáneos.",
        "Continue Playing your Favorite Game": "Sigue jugando tu juego favorito",
        "Pick up right where you left off with automatic tracking of your recent Roblox experiences and servers.": "Retoma justo donde lo dejaste con seguimiento automático de tus experiencias y servidores recientes.",
        "Lag Switch": "Lag Switch",
        "Freeze your Roblox client cleanly via hotkey for an instant tactical advantage.": "Congela tu cliente de Roblox limpiamente con un atajo para una ventaja táctica instantánea.",
        "FastFlag Hub": "FastFlag Hub",
        "Search your FFlags for your favorite games with Popular, Community, and 46 Default game-ready presets.": "Busca FFlags para tus juegos favoritos con presets Populares, de la Comunidad y 46 por defecto listos para usar.",
        "WINDOWS APP": "APP DE WINDOWS",
        "Download Leitostrap for Windows now": "Descarga Leitostrap para Windows ahora",
        "Install Leitostrap once and keep FastFlags, presets, Roblox builds, and customization tools in one focused desktop workspace.": "Instala Leitostrap una vez y mantén FastFlags, presets, versiones de Roblox y personalización en un solo lugar.",
        "Download for Windows": "Descargar para Windows",
        "Cook with your FastFlags now!": "¡Cocina con tus FastFlags ahora!",
        "Combine live memory injection, custom presets, and instant in-game tweaks to push Roblox performance to the limit.": "Combina inyección de memoria en vivo, presets personalizados y ajustes instantáneos en el juego para llevar el rendimiento de Roblox al límite.",
        "Every tool, mod, and customization feature inside the Windows client.": "Cada herramienta, mod y función de personalización dentro del cliente de Windows.",
        "FastFlags & Engine": "FastFlags y Motor",
        "Mods": "Mods",
        "Roblox": "Roblox",
        "Customization": "Personalización",
        "Community Reviews": "Reseñas de la Comunidad",
        "What players say about Leitostrap — straight from our public database.": "Lo que dicen los jugadores sobre Leitostrap — directo desde nuestra base de datos pública.",
        "Average Stars": "Estrellas promedio",
        "Total Reviews": "Reseñas totales",
        "Recommend": "Recomiendan",
        "Write a review": "Escribir reseña",
        "Community FastFlags": "FastFlags de la Comunidad",
        "Submit a flag": "Enviar un flag"
      },
      pt: {
        "Products": "Produtos",
        "Features": "Recursos",
        "Community": "Comunidade",
        "Download": "Baixar",
        "Documentation": "Documentação",
        "An app built for Roblox, featuring customization and optimization": "Um app feito para Roblox, com personalização e otimização",
        "Everything you can imagine doing in Roblox, you can do with Leitostrap.": "Tudo o que você imagina fazer no Roblox, pode fazer com o Leitostrap.",
        "Download Now": "Baixar agora",
        "Read the docs": "Ler documentação",
        "WINDOWS APP": "APP WINDOWS",
        "Download Leitostrap for Windows now": "Baixe o Leitostrap para Windows agora",
        "Download for Windows": "Baixar para Windows",
        "Browse FastFlag Hub from one place.": "Explore o FastFlag Hub em um só lugar.",
        "Community Reviews": "Avaliações da Comunidade",
        "Average Stars": "Média de estrelas",
        "Total Reviews": "Total de avaliações",
        "Recommend": "Recomendam",
        "Write a review": "Escrever avaliação"
      },
      fr: {
        "Products": "Produits",
        "Features": "Fonctionnalités",
        "Community": "Communauté",
        "Download": "Télécharger",
        "Documentation": "Documentation",
        "An app built for Roblox, featuring customization and optimization": "Une application conçue pour Roblox, avec personnalisation et optimisation",
        "Everything you can imagine doing in Roblox, you can do with Leitostrap.": "Tout ce que vous imaginez faire dans Roblox, vous pouvez le faire avec Leitostrap.",
        "Download Now": "Télécharger maintenant",
        "Read the docs": "Lire la doc",
        "WINDOWS APP": "APPLICATION WINDOWS",
        "Download Leitostrap for Windows now": "Téléchargez Leitostrap pour Windows",
        "Download for Windows": "Télécharger pour Windows",
        "Browse FastFlag Hub from one place.": "Parcourez le FastFlag Hub au même endroit.",
        "Community Reviews": "Avis de la Communauté",
        "Average Stars": "Note moyenne",
        "Total Reviews": "Total des avis",
        "Recommend": "Recommandent"
      },
      de: {
        "Products": "Produkte",
        "Features": "Funktionen",
        "Community": "Community",
        "Download": "Herunterladen",
        "Documentation": "Dokumentation",
        "An app built for Roblox, featuring customization and optimization": "Eine App für Roblox mit Anpassung und Optimierung",
        "Everything you can imagine doing in Roblox, you can do with Leitostrap.": "Alles, was du dir in Roblox vorstellen kannst, geht mit Leitostrap.",
        "Download Now": "Jetzt herunterladen",
        "Read the docs": "Doku lesen",
        "WINDOWS APP": "WINDOWS-APP",
        "Download Leitostrap for Windows now": "Leitostrap für Windows herunterladen",
        "Download for Windows": "Für Windows herunterladen",
        "Browse FastFlag Hub from one place.": "FastFlag Hub an einem Ort durchsuchen.",
        "Community Reviews": "Community-Bewertungen",
        "Average Stars": "Sterne-Schnitt",
        "Total Reviews": "Bewertungen gesamt",
        "Recommend": "Empfehlen"
      }
    };

    function applyLang(targetLang) {
      document.documentElement.lang = targetLang;
      try { localStorage.setItem("leito_lang", targetLang); } catch (e) {}
      var map = DICT[targetLang];
      if (!map) return;
      var walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT, null);
      var node;
      while ((node = walker.nextNode())) {
        var raw = node.nodeValue;
        var trimmed = raw.trim();
        if (trimmed && map[trimmed]) {
          node.nodeValue = raw.replace(trimmed, map[trimmed]);
        }
      }
    }

    // Add language selector to navbar social area
    var navSocial = document.querySelector(".nav-social");
    if (navSocial) {
      var wrap = document.createElement("div");
      wrap.className = "lang-switch";
      var sel = document.createElement("select");
      sel.setAttribute("aria-label", "Language");
      [
        ["en", "EN"],
        ["es", "ES"],
        ["pt", "PT"],
        ["fr", "FR"],
        ["de", "DE"]
      ].forEach(function (pair) {
        var opt = document.createElement("option");
        opt.value = pair[0];
        opt.textContent = pair[1];
        if (pair[0] === lang) opt.selected = true;
        sel.appendChild(opt);
      });
      sel.addEventListener("change", function () {
        var next = sel.value;
        try { localStorage.setItem("leito_lang", next); } catch (e) {}
        var cleanRel = relPath.replace(/^\/(en|es|pt|fr|de)(?=\/|$)/, "") || "/";
        if (cleanRel.charAt(0) !== "/") cleanRel = "/" + cleanRel;
        location.pathname = siteBase + "/" + next + cleanRel;
      });
      wrap.appendChild(sel);
      navSocial.appendChild(wrap);
    }

    if (lang !== "en") {
      applyLang(lang);
    }
  })();

loadGitHub();
  loadDiscord();
  loadProjectMeta();
  loadReviews();
  initReviewForm();
  loadFlags();
  initFlagCopy();
  initFlagForm();
  initListFilters();
  initOverlays();
  setInterval(loadDiscord, DISCORD_POLL);
})();
