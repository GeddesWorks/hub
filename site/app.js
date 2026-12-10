// GeddesWorks hub: the "Get the 3D files" list.
// designs.json is written by Maker Studio whenever a design goes live;
// extra-designs.json is for designs added by hand (same fields).
(function () {
  "use strict";

  var body = document.body;
  var toggle = document.getElementById("files-toggle");
  var panel = document.getElementById("files-panel");
  var grid = document.getElementById("grid");
  var empty = document.getElementById("empty");
  var search = document.getElementById("search");
  var sub = document.getElementById("files-sub");
  var designs = [];
  var loaded = false;

  document.getElementById("year").textContent = new Date().getFullYear();

  // The old Flutter site used /#/c for the personal version (headshot + LinkedIn).
  function route() {
    var h = decodeURIComponent(location.hash.replace(/^#\/?/, ""));
    body.classList.toggle("personal", h === "c");
    var m = h.match(/^(?:d|design)\/(.+)$/);
    if (m) open(m[1]);
    else if (h === "files") open();
  }

  function open(slug) {
    setOpen(true);
    if (!slug) return;
    whenLoaded(function () {
      search.value = "";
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
    var seen = {};
    parts.forEach(function (p) {
      (Array.isArray(p) ? p : p.designs || []).forEach(function (d) {
        if (!d || !d.slug || !d.url || seen[d.slug]) return;
        seen[d.slug] = true;
        d._hay = norm([d.title, d.summary, (d.tags || []).join(" "), d.platform].join(" "));
        designs.push(d);
      });
    });
    designs.sort(function (a, b) { return (b.date || "").localeCompare(a.date || ""); });
    sub.textContent = designs.length
      ? designs.length + (designs.length === 1 ? " design" : " designs") + " from my posts"
      : "Every design from my posts";
    loaded = true;
    render();
    waiting.splice(0).forEach(function (fn) { fn(); });
  });

  function norm(s) {
    return (s || "").toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/[^a-z0-9]+/g, " ");
  }

  function render() {
    var words = norm(search.value).split(" ").filter(Boolean);
    var shown = designs.filter(function (d) {
      return words.every(function (w) { return d._hay.indexOf(w) !== -1; });
    });
    grid.textContent = "";
    shown.forEach(function (d) {
      var li = document.createElement("li");
      li.className = "design";
      li.id = "d-" + d.slug;
      var a = document.createElement("a");
      a.href = d.url;
      a.rel = "noopener";
      a.title = d.title;
      if (d.image) {
        var img = document.createElement("img");
        img.className = "thumb";
        img.src = d.image;
        img.alt = "";
        img.loading = "lazy";
        img.decoding = "async";
        a.appendChild(img);
      }
      var t = document.createElement("span");
      t.className = "title";
      t.textContent = d.title;
      var w = document.createElement("span");
      w.className = "where";
      w.textContent = "↗ " + (d.platform || "MakerWorld");
      a.appendChild(t);
      a.appendChild(w);
      li.appendChild(a);
      grid.appendChild(li);
    });
    empty.hidden = shown.length > 0 || !loaded;
    if (!designs.length && loaded) {
      empty.hidden = false;
      empty.textContent = "Designs are on their way. Check back soon.";
    }
  }

  search.addEventListener("input", render);
  window.addEventListener("hashchange", route);
  route();
})();
