function initTimeline() {
  const timeline = document.querySelector(".timeline");
  const nav = document.querySelector(".month-nav");
  const scroller = nav.querySelector(".month-scroll");
  const track = nav.querySelector(".month-track");
  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
  const originalDesign = document.documentElement.dataset.sample === "original";
  const months = [];

  for (const section of timeline.querySelectorAll(".month")) {
    const date = section.querySelector(".entry time");
    if (!date) {
      section.hidden = true;
      continue;
    }

    const name = section.querySelector("h2").textContent.trim();
    const shortName = name.slice(0, 3);
    const link = document.createElement("a");
    link.className = "month-link";
    link.href = "#" + section.id;
    link.setAttribute("aria-label", name);
    link.textContent = shortName;
    if (shortName === "Dec") {
      const year = date.dateTime.slice(0, 4);
      link.textContent = originalDesign ? "Dec ’" + year.slice(-2) : "Dec. " + year;
    }
    track.append(link);
    months.push({ section, link });
  }

  if (!months.length) return;
  const listeners = new AbortController();
  const { signal } = listeners;
  months[months.length - 1].section.classList.add("is-last");
  track.style.setProperty("--month-count", months.length);
  document.documentElement.classList.add("has-timeline");
  nav.hidden = false;

  // Size every desktop photo to one common width, allowing for the tallest
  // aspect ratio. Explicit image dimensions also reserve its inline space.
  const photos = Array.from(timeline.querySelectorAll(".month-photo img"));
  function fitPhotoColumn() {
    const ratios = photos.map(image => {
      const width = image.naturalWidth || Number(image.getAttribute("width"));
      const height = image.naturalHeight || Number(image.getAttribute("height"));
      return width && height ? width / height : 1.5;
    });
    if (ratios.length) timeline.style.setProperty("--photo-ratio", Math.min(...ratios));
  }
  for (const photo of photos) photo.addEventListener("load", fitPhotoColumn, { once: true, signal });
  fitPhotoColumn();

  let current = -1;
  function monthCenter(link) {
    return link.offsetLeft + link.offsetWidth / 2;
  }

  function centerMonth(link, animate = true) {
    const left = monthCenter(link) - scroller.clientWidth / 2;
    scroller.scrollTo({ left, behavior: animate && !reducedMotion.matches ? "smooth" : "instant" });
  }

  function clearOutgoingPhoto() {
    timeline.querySelector(".is-outgoing")?.classList.remove("is-outgoing");
  }

  function selectMonth(index) {
    if (index === current) return;
    const previous = months[current];
    const next = months[index];
    current = index;

    // Only a figure that was on screen should ever fade out. All other
    // figures stay hidden, including on the very first paint and on rotation.
    clearOutgoingPhoto();
    if (previous) {
      const figure = previous.section.querySelector(".month-photo");
      if (next && figure && getComputedStyle(figure).position === "fixed") {
        previous.section.classList.add("is-outgoing");
      }
      previous.link.removeAttribute("aria-current");
      previous.link.classList.remove("from-opening");
      previous.section.classList.remove("is-current", "from-opening");
    }
    track.classList.toggle("is-live", Boolean(next));
    if (!next) {
      centerMonth(months[0].link);
      return;
    }

    if (!previous) {
      track.style.setProperty("--rule-origin", monthCenter(next.link) + "px");
      next.link.classList.add("from-opening");
      next.section.classList.add("from-opening");
    }
    next.link.setAttribute("aria-current", "location");
    next.section.classList.add("is-current");
    centerMonth(next.link);
  }

  function updateSelection() {
    // Before the bar pins, its bottom travels with the first section. Compare
    // against its pinned height, allowing a pixel for fragment jump rounding.
    const readingTop = nav.getBoundingClientRect().height + 1;
    let index = months.length - 1;
    while (index >= 0 && months[index].section.getBoundingClientRect().top > readingTop) index--;
    selectMonth(index);
  }

  let frame = 0;
  function scheduleUpdate() {
    if (frame) return;
    frame = requestAnimationFrame(() => {
      frame = 0;
      updateSelection();
    });
  }

  // Native fragment links snap directly to the section and support history,
  // keyboard navigation and opening a month in a new tab.
  track.addEventListener("click", event => {
    if (event.target === months[current]?.link) centerMonth(event.target);
  }, { signal });
  window.addEventListener("scroll", scheduleUpdate, { passive: true, signal });
  window.addEventListener("pageshow", scheduleUpdate, { signal });
  const layoutObserver = new ResizeObserver(scheduleUpdate);
  layoutObserver.observe(document.body);
  layoutObserver.observe(nav);
  let trackWidth = scroller.clientWidth;
  window.addEventListener("resize", () => {
    clearOutgoingPhoto();
    if (scroller.clientWidth !== trackWidth) {
      trackWidth = scroller.clientWidth;
      if (current >= 0) centerMonth(months[current].link, false);
    }
    scheduleUpdate();
  }, { signal });
  updateSelection();

  // A new publication or Studio revision can change the set of months.
  return () => {
    listeners.abort();
    layoutObserver.disconnect();
    cancelAnimationFrame(frame);
    track.replaceChildren();
    track.classList.remove("is-live");
    timeline.style.removeProperty("--photo-ratio");
    nav.hidden = true;
    document.documentElement.classList.remove("has-timeline");
  };
}
