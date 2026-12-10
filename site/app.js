// GeddesWorks hub: the "Get the 3D files" list.
// designs.json is written by Maker Studio (every design live on MakerWorld, or on Cults3D
// when it isn't on MakerWorld); extra-designs.json is for designs added by hand.
(function () {
  "use strict";

  var NEW_DAYS = 14;
  var body = document.body;
  var toggle = document.getElementById("files-toggle");
  var panel = document.getElementById("files-panel");
  var grid = document.getElementById("grid");
  var chips = document.getElementById("chips");
  var empty = document.getElementById("empty");
  var search = document.getElementById("search");
  var sub = document.getElementById("files-sub");
  var designs = [];
  var loaded = false;
  var collector = "";
  var chip = "";

  document.getElementById("year").textContent = new Date().getFullYear();

  // Visitors from Instagram (its in-app browser, or a link out of it) get the list open.
  var fromInstagram = /Instagram/i.test(navigator.userAgent) || /instagram\.com/i.test(document.referrer) ||
    /[?&](src|utm_source)=(ig|instagram)\b/i.test(location.search);
  var source = fromInstagram ? "instagram" : "other";

  function beacon(kind, slug) {
    if (!collector || !navigator.sendBeacon) return;
    try {
      navigator.sendBeacon(collector, new Blob([JSON.stringify({ k: kind, s: slug || "", src: source })], { type: "text/plain" }));
    } catch (e) { /* counting is best-effort */ }
  }

  // The old Flutter site used /#/c for the personal version (headshot + LinkedIn).
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    body.classList.toggle("personal", h === "c");
    var m = h.match(/^(?:d|design)\/(.+)$/);
    if (m) open(m[1]);
    else if (h === "files" || fromInstagram) open();
  }

  function open(slug) {
    setOpen(true);
    if (!slug) return;
    whenLoaded(function () {
      search.value = "";
      chip = "";
      render();
      var el = document.getElementById("d-" + slug);
      if (!el) return;
      el.classList.add("hit");
      el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
  }

  function setOpen(on) {
    toggle.setAttribute("aria-expanded", on ? "true" : "false");
    panel.hidden = !on;
  }

  toggle.addEventListener("click", function () {
    var on = toggle.getAttribute("aria-expanded") !== "true";
    setOpen(on);
    if (on && window.matchMedia("(min-width: 700px)").matches) search.focus();
  });

  var waiting = [];
  function whenLoaded(fn) { loaded ? fn() : waiting.push(fn); }

  function getJSON(url) {
    return fetch(url, { cache: "no-cache" })
      .then(function (r) { return r.ok ? r.json() : { designs: [] }; })
      .catch(function () { return { designs: [] }; });
  }

  Promise.all([getJSON("designs.json"), getJSON("extra-designs.json")]).then(function (parts) {
    collector = (parts[0] && parts[0].collector) || "";
    var seen = {};
    parts.forEach(function (p) {
      (Array.isArray(p) ? p : p.designs || []).forEach(function (d) {
        if (!d || !d.slug || !d.url || seen[d.slug]) return;
        seen[d.slug] = true;
        d._hay = norm([d.title, d.summary, (d.tags || []).join(" "), d.platform, d.category].join(" "));
        designs.push(d);
      });
    });
    designs.sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
    sub.textContent = designs.length
      ? designs.length + (designs.length === 1 ? " design" : " designs") + " ready to print"
      : "Every design from my posts";
    buildChips();
    loaded = true;
    render();
    beacon("open");
    waiting.splice(0).forEach(function (fn) { fn(); });
  });

  function buildChips() {
    var counts = {};
    designs.forEach(function (d) { if (d.category && d.category !== "Other") counts[d.category] = (counts[d.category] || 0) + 1; });
    var names = Object.keys(counts).sort(function (a, b) { return counts[b] - counts[a]; });
    if (names.length < 2) return;
    [""].concat(names).forEach(function (name) {
      var b = document.createElement("button");
      b.type = "button";
      b.className = "chip";
      b.textContent = name || "All";
      b.dataset.cat = name;
      b.setAttribute("aria-pressed", name === chip ? "true" : "false");
      b.addEventListener("click", function () { chip = name; render(); });
      chips.appendChild(b);
    });
    chips.hidden = false;
  }

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ");
  }

  function isNew(d) {
    if (!d.date) return false;
    var t = Date.parse(d.date + "T00:00:00Z");
    return !isNaN(t) && Date.now() - t < NEW_DAYS * 86400000;
  }

  function fmt(n) { return n >= 1000 ? (n / 1000).toFixed(n >= 10000 ? 0 : 1).replace(/\.0$/, "") + "k" : String(n); }

  function render() {
    var words = norm(search.value).split(" ").filter(Boolean);
    Array.prototype.forEach.call(chips.children, function (b) {
      b.setAttribute("aria-pressed", b.dataset.cat === chip ? "true" : "false");
    });
    var shown = designs.filter(function (d) {
      return (!chip || d.category === chip) && words.every(function (w) { return d._hay.indexOf(w) !== -1; });
    });
    var browsing = !words.length && !chip;
    grid.textContent = "";
    shown.forEach(function (d, i) {
      var li = document.createElement("li");
      li.className = "design" + (browsing && i === 0 && shown.length > 2 ? " featured" : "");
      li.id = "d-" + d.slug;
      var a = document.createElement("a");
      a.href = d.url;
      a.rel = "noopener";
      a.title = d.title;
      a.addEventListener("click", function () { beacon("tap", d.slug); });
      if (isNew(d)) {
        var badge = document.createElement("span");
        badge.className = "badge";
        badge.textContent = "New";
        li.appendChild(badge);
      }
      if (d.image) {
        var img = document.createElement("img");
        img.className = "thumb";
        img.src = d.image;
        img.alt = "";
        img.loading = i < 6 ? "eager" : "lazy";
        img.decoding = "async";
        a.appendChild(img);
      }
      var t = document.createElement("span");
      t.className = "title";
      t.textContent = d.title;
      a.appendChild(t);
      var meta = document.createElement("span");
      meta.className = "meta";
      var w = document.createElement("span");
      w.className = "where";
      w.textContent = "↗ " + (d.platform || "MakerWorld");
      meta.appendChild(w);
      var st = d.stats || {};
      if (st.downloads) meta.appendChild(stat("⬇ " + fmt(st.downloads), st.downloads + " downloads"));
      if (st.likes) meta.appendChild(stat("♥ " + fmt(st.likes), st.likes + " likes"));
      a.appendChild(meta);
      li.appendChild(a);
      grid.appendChild(li);
    });
    empty.hidden = shown.length > 0 || !loaded;
    if (!designs.length && loaded) {
      empty.hidden = false;
      empty.textContent = "Designs are on their way. Check back soon.";
    }
  }

  function stat(text, label) {
    var s = document.createElement("span");
    s.textContent = text;
    s.title = label;
    s.setAttribute("aria-label", label);
    return s;
  }

  search.addEventListener("input", render);
  window.addEventListener("hashchange", route);
  route();
})();
