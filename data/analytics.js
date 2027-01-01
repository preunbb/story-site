// Daily opens only on the published site. See workers/story-views/README.md.
(function () {
  var current;
  function visit(name) {
    // A tab click and its hashchange both call showTab. Count only entry.
    if (name === current) return;
    current = name;
    if (["stories", "captions", "ratings"].includes(name)) return;
    send({ page: name });
  }

  function send(event) {
    var cfg = window.DATA_ANALYTICS || {};
    var url = (cfg.ingestUrl || "").trim();
    if (!url) return;
    try {
      fetch(url, {
        method: "POST",
        mode: "cors",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(event),
        keepalive: true,
      }).catch(function () {});
    } catch (e) {}
  }

  window.DATA_ANALYTICS = {
    ingestUrl: window.location.origin === "https://preunbb.github.io"
      ? "https://story-site-story-views.boozlejam.workers.dev/v1/hit"
      : "",
    send: send,
    visit: visit,
  };
  var page = document.currentScript?.dataset.page;
  if (page) visit(page);
})();
