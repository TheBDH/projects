// The public page and the Studio preview share the same renderer. The preview
// receives the displayed document directly, never a browser-side read token.
const projectId = "c5wne0qs";
const dataset = "production";
const monthsLong = ["January", "February", "March", "April", "May", "June", "July",
  "August", "September", "October", "November", "December"];
const monthsAP = ["Jan.", "Feb.", "March", "April", "May", "June", "July",
  "Aug.", "Sept.", "Oct.", "Nov.", "Dec."];
let stopTimeline;

function element(tag, className, text) {
  const node = document.createElement(tag);
  if (className) node.className = className;
  if (text) node.textContent = text;
  return node;
}

function safeLink(href) {
  if (typeof href !== "string" || !/^https?:\/\//i.test(href)) return null;
  const link = element("a");
  link.href = href;
  return link;
}

function paragraphs(blocks = []) {
  const fragment = document.createDocumentFragment();
  for (const block of blocks) {
    if (block._type !== "block") continue;
    const p = element("p");
    p.dataset.key = block._key;
    for (const span of block.children ?? []) {
      if (span._type !== "span") continue;
      let node = document.createTextNode(span.text ?? "");
      for (const mark of span.marks ?? []) {
        const wrapper = mark === "em" || mark === "strong" ? element(mark)
          : safeLink(block.markDefs?.find(def => def._key === mark && def._type === "link")?.href);
        if (!wrapper) continue;
        wrapper.append(node);
        node = wrapper;
      }
      p.append(node);
    }
    fragment.append(p);
  }
  return fragment;
}

function photograph(photo, position, placeholder) {
  const archive = position !== "month";
  const figure = element("figure", (archive ? "archive-photo " : "") + position + "-photo");
  const asset = /^image-([a-z0-9]+)-(\d+)x(\d+)-([a-z0-9]+)$/i.exec(photo?.asset?._ref);
  if (!asset) {
    if (!placeholder) return null;
    figure.append(element("div", "photo-placeholder", placeholder),
      element("figcaption", "caption", "Photograph forthcoming."));
    return figure;
  }
  const image = element("img");
  image.alt = photo.alt || "";
  if (position === "closing") image.loading = "lazy";
  const [, hash, width, height, format] = asset;
  image.width = Number(width);
  image.height = Number(height);
  const url = "https://cdn.sanity.io/images/" + projectId + "/" + dataset + "/" +
    hash + "-" + width + "x" + height + "." + format + "?auto=format&fit=max&w=";
  const sizes = [480, 800, 1200, 1600].filter(size => size < image.width);
  sizes.push(Math.min(2000, image.width));
  image.srcset = sizes.map(size => url + size + " " + size + "w").join(", ");
  image.sizes = archive ? "(max-width: 990px) 100vw, 990px" : "(min-width: 896px) and (orientation: landscape) 36vw, 100vw";
  image.src = url + "1600";
  const caption = element("figcaption");
  const credit = safeLink(photo.creditUrl) ?? element("span");
  credit.className = archive ? "archive-credit" : "credit";
  credit.textContent = photo.credit || "";
  caption.append(element("span", "caption", photo.caption), credit);
  figure.append(image, caption);
  if (position === "closing") {
    figure.id = "closing-photo";
    figure.tabIndex = -1;
  }
  return figure;
}

function monthSection(month, preview) {
  const entries = (month.entries ?? []).filter(entry => entry.date?.startsWith(month.month + "-"));
  if (!entries.length) return null;
  const [year, number] = month.month.split("-");
  const name = monthsLong[number - 1];
  if (!name) return null;
  const title = name + " " + year;
  const section = element("section", "month");
  section.id = name.slice(0, 3).toLowerCase() + "-" + year;
  section.tabIndex = -1;
  const heading = element("h2", "visually-hidden", title);
  heading.id = section.id + "-heading";
  section.setAttribute("aria-labelledby", heading.id);
  section.append(heading);
  const photo = photograph(month.photo, "month", preview && title);
  if (photo) section.append(photo);

  for (const entry of entries.sort((a, b) => a.date.localeCompare(b.date))) {
    const row = element("div", "entry");
    const label = element("h3", "entry-date");
    const date = monthsAP[number - 1] + " " + Number(entry.date.slice(8)) + ", " + year;
    const time = element("time", "", date);
    time.dateTime = entry.date;
    label.append(time);
    const copy = element("div", "entry-copy");
    copy.append(paragraphs(entry.body));
    row.append(label, copy);
    section.append(row);
  }
  return section;
}

// Hold the reader's paragraph still when an editor publishes a change above it.
function readingPosition() {
  const top = document.querySelector(".month-nav").getBoundingClientRect().height;
  for (const p of document.querySelectorAll("p[data-key]")) {
    const rect = p.getBoundingClientRect();
    if (rect.bottom > top && rect.top < innerHeight) return {key: p.dataset.key, top: rect.top};
  }
}

function updateSearchDescription(description) {
  const current = document.head.querySelector('meta[name="description"]');
  if (!description) {
    current?.remove();
    return;
  }
  const meta = current || document.createElement("meta");
  meta.name = "description";
  meta.content = description;
  if (!current) document.head.append(meta);
}

function renderArticle(article, preview = false) {
  const position = readingPosition();
  const firstRender = !stopTimeline;
  const opening = document.querySelector(".opening");
  const timeline = document.querySelector(".timeline");
  const status = document.getElementById("status");
  const headline = article.headline || document.querySelector('meta[property="og:title"]').content;
  const sample = document.documentElement.dataset.sample;
  document.title = sample ? sampleNames[sample] + " sample | " + headline : headline;
  updateSearchDescription(article.description?.trim());
  document.getElementById("headline").textContent = headline;
  document.querySelector(".byline").textContent = article.byline || "";
  document.querySelector(".design-credit").textContent = article.designCredit?.trim() || "";
  document.querySelector(".introduction").replaceChildren(paragraphs(article.intro));
  document.querySelectorAll(".archive-photo").forEach(figure => figure.remove());
  const firstPhoto = photograph(article.openingPhoto, "opening");
  if (firstPhoto) opening.append(firstPhoto);
  const lastPhoto = photograph(article.closingPhoto, "closing");
  if (lastPhoto) timeline.after(lastPhoto);

  const sections = (article.months ?? []).filter(item => item.month)
    .sort((a, b) => a.month.localeCompare(b.month))
    .map(item => monthSection(item, preview)).filter(Boolean);
  stopTimeline?.();
  timeline.replaceChildren(...sections);
  status.hidden = true;
  document.querySelector("article").hidden = false;
  if (window !== window.top) {
    for (const a of document.querySelectorAll("article a[href^='http']")) {
      a.target = "_blank";
      a.rel = "noopener noreferrer";
    }
  }
  stopTimeline = initTimeline();
  if (position) {
    const anchor = Array.from(document.querySelectorAll("p[data-key]")).find(p => p.dataset.key === position.key);
    if (anchor) scrollBy(0, anchor.getBoundingClientRect().top - position.top);
  } else if (firstRender && location.hash) {
    document.getElementById(location.hash.slice(1))?.scrollIntoView();
  }
}
