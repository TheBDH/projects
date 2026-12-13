(() => {
  const status = document.getElementById("status");
  status.textContent = "Loading the timeline…";

  // The local draft is deliberately gitignored. Never request it over HTTP.
  if (location.protocol === "file:") {
    const script = document.createElement("script");
    script.src = "local-draft.js";
    script.onerror = () => { status.textContent = "Open the Studio preview or serve the site over HTTP."; };
    document.head.append(script);
    return;
  }

  const api = "/v2025-02-19/data/";
  const query = new URL("https://" + projectId + ".apicdn.sanity.io" + api + "query/" + dataset);
  query.searchParams.set("perspective", "published");
  query.searchParams.set("query", `*[_id == "dec13" && _type == "timelineArticle"][0]{
    _rev, headline, byline, designCredit, description, intro, openingPhoto, closingPhoto,
    months[]{month, photo, entries[]{date, body}}
  }`);

  let revision, request, stream, retry;
  let tags = [];
  async function refresh(eventId) {
    clearTimeout(retry);
    request?.abort();
    request = new AbortController();
    const url = new URL(query);
    if (eventId) url.searchParams.set("lastLiveEventId", eventId);
    try {
      const response = await fetch(url, {signal: request.signal, credentials: "omit"});
      if (!response.ok) throw new Error("Article request failed");
      const {result, syncTags} = await response.json();
      tags = syncTags ?? [];
      if (!result) {
        document.querySelector("article").hidden = true;
        status.textContent = "This timeline is not available yet.";
        status.hidden = false;
        revision = undefined;
      } else if (result._rev !== revision) {
        renderArticle(result);
        revision = result._rev;
      }
    } catch (error) {
      if (error.name === "AbortError") return;
      if (!revision) status.textContent = "Unable to load the timeline. Retrying…";
      retry = setTimeout(() => refresh(eventId), 15000);
    }
  }

  // Sanity sends invalidated query tags, never the draft or a private token.
  function connect() {
    refresh();
    if (!window.EventSource) return;
    stream = new EventSource("https://" + projectId + ".api.sanity.io" + api + "live/events/" + dataset);
    stream.onmessage = event => {
      const changed = JSON.parse(event.data).tags ?? [];
      if (!tags.length || changed.some(tag => tags.includes(tag))) refresh(event.lastEventId);
    };
    stream.addEventListener("restart", () => refresh());
    stream.addEventListener("goaway", () => stream.close());
  }

  // Keep active readers up to date even on networks that block event streams.
  function refreshIfDisconnected() {
    if (!document.hidden && (!stream || stream.readyState !== EventSource.OPEN)) refresh();
  }

  connect();
  setInterval(refreshIfDisconnected, 60000);
  window.addEventListener("pagehide", () => {
    stream?.close();
    request?.abort();
    clearTimeout(retry);
  });
  window.addEventListener("pageshow", event => { if (event.persisted) connect(); });
  document.addEventListener("visibilitychange", refreshIfDisconnected);
})();
