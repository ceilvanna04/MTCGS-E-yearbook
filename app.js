const PAGE_COUNT = 86;
const ARCHIVE_PAGE_SIZE = 12;

const pages = [
  { label: "Front cover", src: "front.png", thumb: "THUMBS/cover-front.jpg", kind: "cover", count: "COVER" },
  ...Array.from({ length: PAGE_COUNT }, (_, index) => {
    const number = index + 1;
    return {
      label: `Page ${number}`,
      src: `PAGES/${number}.png`,
      thumb: `THUMBS/page-${String(number).padStart(2, "0")}.jpg`,
      kind: "page",
      number,
      count: String(number).padStart(2, "0"),
    };
  }),
  { label: "Back cover", src: "BACK.png", thumb: "THUMBS/cover-back.jpg", kind: "cover", count: "BACK" },
];

const inserts = [
  {
    label: "A Letter to All the Graduates",
    summary: "A note on time, purpose, relationships, and thriving after the pandemic.",
    author: "Merle S. Ole",
    role: "CEO · President",
    portrait: "THUMBS/SPEAKERS/merle-ole.jpg",
  },
  {
    label: "How Do We Mold the Future in Our Hands?",
    summary: "A message of thanks to families, educators, and the school community.",
    author: "Vicente A. Ole",
    role: "Vice President",
    portrait: "THUMBS/SPEAKERS/vicente-ole.jpg",
  },
  {
    label: "I Failed Many Times, Big Time",
    summary: "A candid reflection on setbacks, learning from failure, and beginning again.",
    author: "Marivic O. Yangco",
    role: "Managing Director",
    portrait: "THUMBS/SPEAKERS/marivic-yangco.jpg",
  },
  {
    label: "Message From the National Academic Director",
    summary: "Guidance for the next chapter: follow your strengths, build resilience, and stay open to new paths.",
    author: "Jay-R H. Leonidas",
    role: "National Academic Director",
    portrait: "THUMBS/SPEAKERS/jay-r-leonidas.jpg",
  },
  {
    label: "He Has Made Everything Beautiful in Its Time",
    summary: "A reflection on growth, humility, and trusting the timing of your own path.",
    author: "Maricar O. Castillo",
    role: "Finance Head",
    portrait: "THUMBS/SPEAKERS/maricar-castillo.jpg",
  },
  {
    label: "Appreciate Your Own Pace",
    summary: "A reminder to celebrate small wins and keep moving one step at a time.",
    author: "Maricris S. Ole",
    role: "Head Auditor",
    portrait: "THUMBS/SPEAKERS/maricris-ole.jpg",
  },
  {
    label: "Magandang Buhay!",
    summary: "Congratulations to MTCGS Batch 2025, with a message about unity and shared responsibility.",
    author: "Emmanuel Santiago",
    role: "HR Supervisor",
    portrait: "THUMBS/SPEAKERS/emmanuel-santiago.jpg",
  },
  {
    label: "A Letter of Gratitude",
    summary: "Thanks to the people and partnerships that helped the school community move forward.",
    author: "Mervin S. Ole",
    role: "ICT Head",
    portrait: "THUMBS/SPEAKERS/mervin-ole.jpg",
  },
].map((insert, index) => ({
  ...insert,
  number: index + 1,
  src: `BOT'S/${index + 1}.jpg`,
  kind: "insert",
}));

const pageImage = document.querySelector("#yearbookPage");
const pageFrame = document.querySelector("#pageFrame");
const pageCaption = document.querySelector("#pageCaption");
const pageCount = document.querySelector("#pageCount");
const pageSlider = document.querySelector("#pageSlider");
const previousButton = document.querySelector("#previousButton");
const nextButton = document.querySelector("#nextButton");
const contentsDialog = document.querySelector("#contentsDialog");
const contentsGrid = document.querySelector("#contentsGrid");
const zoomDialog = document.querySelector("#zoomDialog");
const zoomImage = document.querySelector("#zoomImage");
const zoomLabel = document.querySelector("#zoomLabel");
const zoomCaption = document.querySelector("#zoomCaption");
const errorToast = document.querySelector("#errorToast");
const archiveGrid = document.querySelector("#archiveGrid");
const pageSearch = document.querySelector("#pageSearch");
const archiveEmpty = document.querySelector("#archiveEmpty");
const loadMoreButton = document.querySelector("#loadMore");
const archiveCount = document.querySelector("#archiveCount");
const mobileMenu = document.querySelector("#mobileMenu");
const studentSearch = document.querySelector("#studentSearch");
const studentSection = document.querySelector("#studentSection");
const studentRecordType = document.querySelector("#studentRecordType");
const studentResults = document.querySelector("#studentResults");
const studentResultSummary = document.querySelector("#studentResultSummary");
const studentEmpty = document.querySelector("#studentEmpty");

const studentRecords = [
  {
    name: "April Joy D. Biliones",
    scanName: "BILIONES, APRIL JOY D.",
    section: "ABM",
    campus: "North Cotabato",
    photo: "THUMBS/STUDENTS/april-joy-biliones.jpg",
    printedPage: 8,
    readerIndex: 9,
    recordType: "honors",
  },
  {
    name: "Rhea E. Cabiel",
    scanName: "CABIEL, RHEA E.",
    section: "ABM",
    campus: "North Cotabato",
    photo: "THUMBS/STUDENTS/rhea-cabiel.jpg",
    printedPage: 8,
    readerIndex: 9,
    recordType: "regular",
  },
];

let currentIndex = 0;
let currentZoomItems = pages;
let currentZoomIndex = 0;
let archiveFilter = "all";
let archiveVisible = ARCHIVE_PAGE_SIZE;
let toastTimer;
let turnTimer;
let progressFrame = 0;

function showError(message) {
  errorToast.textContent = message;
  errorToast.classList.add("show");
  window.clearTimeout(toastTimer);
  toastTimer = window.setTimeout(() => errorToast.classList.remove("show"), 3200);
}

function showPage(index, animate = true) {
  const nextIndex = Math.max(0, Math.min(pages.length - 1, index));
  const page = pages[nextIndex];
  currentIndex = nextIndex;
  pageImage.src = page.thumb;
  pageImage.alt = `Yearbook ${page.label.toLowerCase()}`;
  pageCaption.textContent = page.label.toUpperCase();
  pageCount.textContent = page.count;
  pageSlider.value = String(nextIndex);
  pageSlider.style.setProperty("--progress", `${(nextIndex / (pages.length - 1)) * 100}%`);
  previousButton.disabled = nextIndex === 0;
  nextButton.disabled = nextIndex === pages.length - 1;
  pageFrame.classList.remove("is-turning");
  window.clearTimeout(turnTimer);
  if (animate) {
    requestAnimationFrame(() => pageFrame.classList.add("is-turning"));
    turnTimer = window.setTimeout(() => pageFrame.classList.remove("is-turning"), 320);
  }
  contentsGrid.querySelectorAll(".contents-item").forEach((button, buttonIndex) => {
    if (buttonIndex === currentIndex) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  });
  if (zoomDialog.open && currentZoomItems === pages) showZoomImage(nextIndex);
}

function createContents() {
  const fragment = document.createDocumentFragment();
  pages.forEach((page, index) => {
    const button = document.createElement("button");
    button.className = "contents-item";
    button.type = "button";
    button.setAttribute("aria-label", `Open ${page.label}`);
    if (index === currentIndex) button.setAttribute("aria-current", "page");

    const image = document.createElement("img");
    image.src = page.thumb;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";
    button.append(image, document.createTextNode(page.label));
    button.addEventListener("click", () => {
      showPage(index, false);
      contentsDialog.close();
    });
    fragment.append(button);
  });
  contentsGrid.append(fragment);
}

function createInserts() {
  const insertGrid = document.querySelector("#insertGrid");
  const fragment = document.createDocumentFragment();
  inserts.forEach((insert) => {
    const button = document.createElement("button");
    button.className = "insert-card reveal";
    button.type = "button";
    button.setAttribute("aria-label", `Open "${insert.label}" by ${insert.author}`);

    const topline = document.createElement("span");
    topline.className = "insert-topline";
    const number = document.createElement("span");
    number.className = "insert-number";
    number.textContent = `MESSAGE ${String(insert.number).padStart(2, "0")}`;
    const category = document.createElement("span");
    category.className = "insert-category";
    category.textContent = "LEADERSHIP NOTE";
    topline.append(number, category);

    const headline = document.createElement("h3");
    headline.className = "insert-headline";
    headline.textContent = insert.label;

    const summary = document.createElement("p");
    summary.className = "insert-summary";
    summary.textContent = insert.summary;

    const byline = document.createElement("span");
    byline.className = "insert-byline";
    const portrait = document.createElement("img");
    portrait.className = "insert-author-photo";
    portrait.src = insert.portrait;
    portrait.alt = "";
    portrait.loading = "lazy";
    portrait.decoding = "async";
    const author = document.createElement("span");
    author.className = "insert-author";
    const authorName = document.createElement("strong");
    authorName.textContent = insert.author;
    const authorRole = document.createElement("small");
    authorRole.textContent = insert.role;
    author.append(authorName, authorRole);
    const readLabel = document.createElement("span");
    readLabel.className = "insert-read-label";
    readLabel.textContent = "Read message ↗";
    byline.append(portrait, author, readLabel);

    button.append(topline, headline, summary, byline);
    button.addEventListener("click", () => openZoom(inserts, insert.number - 1));
    fragment.append(button);
  });
  insertGrid.append(fragment);
}

function renderArchive() {
  const term = pageSearch.value.trim().toLowerCase();
  const filteredPages = pages.filter((page) => {
    const matchesType = archiveFilter === "all" || page.kind === (archiveFilter === "covers" ? "cover" : "page");
    const matchesSearch = !term || page.label.toLowerCase().includes(term) || String(page.number ?? "").includes(term);
    return matchesType && matchesSearch;
  });
  const visiblePages = filteredPages.slice(0, archiveVisible);
  const fragment = document.createDocumentFragment();

  visiblePages.forEach((page) => {
    const index = pages.indexOf(page);
    const button = document.createElement("button");
    button.className = "archive-card";
    button.type = "button";
    button.setAttribute("aria-label", `Read ${page.label}`);

    const image = document.createElement("img");
    image.src = page.thumb;
    image.alt = "";
    image.loading = "lazy";
    image.decoding = "async";

    const footer = document.createElement("span");
    footer.className = "archive-card-footer";
    footer.innerHTML = `<strong>${page.label}</strong><span aria-hidden="true">↗</span>`;
    button.append(image, footer);
    button.addEventListener("click", () => {
      showPage(index, false);
      document.querySelector("#reader").scrollIntoView({ behavior: "smooth" });
    });
    fragment.append(button);
  });

  archiveGrid.replaceChildren(fragment);
  archiveEmpty.hidden = filteredPages.length > 0;
  archiveCount.textContent = filteredPages.length === 0
    ? "No pages found"
    : `Showing ${visiblePages.length} of ${filteredPages.length}`;
  loadMoreButton.hidden = visiblePages.length >= filteredPages.length;
}

function normalizeSearchText(value) {
  return value.normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase();
}

function renderStudentDirectory() {
  const query = normalizeSearchText(studentSearch.value.trim());
  const searchTokens = query.split(/\s+/).filter(Boolean);
  const sectionFilter = studentSection.value;
  const recordTypeFilter = studentRecordType.value;
  const matches = studentRecords.filter((student) => {
    const searchableName = normalizeSearchText(`${student.name} ${student.scanName}`);
    const matchesName = searchTokens.every((token) => searchableName.includes(token));
    const matchesSection = !sectionFilter || `${student.section}|${student.campus}` === sectionFilter;
    const matchesRecordType = !recordTypeFilter || student.recordType === recordTypeFilter;
    return matchesName && matchesSection && matchesRecordType;
  });
  const fragment = document.createDocumentFragment();

  matches.forEach((student) => {
    const card = document.createElement("article");
    card.className = "student-card";

    const photoWrap = document.createElement("div");
    photoWrap.className = "student-photo-wrap";
    const image = document.createElement("img");
    image.src = student.photo;
    image.alt = `Portrait of ${student.name}`;
    image.loading = "lazy";
    image.decoding = "async";
    const recordTag = document.createElement("span");
    recordTag.className = `student-record-tag student-record-tag-${student.recordType}`;
    recordTag.textContent = student.recordType === "honors" ? "Honors example · demo" : "Regular example · demo";
    photoWrap.append(image, recordTag);

    const details = document.createElement("div");
    details.className = "student-card-details";
    const section = document.createElement("span");
    section.className = "student-card-section";
    section.textContent = `${student.section} · ${student.campus}`;
    const name = document.createElement("h3");
    name.textContent = student.name;
    const source = document.createElement("span");
    source.className = "student-card-source";
    source.textContent = `Printed yearbook page ${student.printedPage}`;
    const openButton = document.createElement("button");
    openButton.className = "button button-outline student-open-page";
    openButton.type = "button";
    openButton.textContent = "View source page";
    openButton.addEventListener("click", () => {
      showPage(student.readerIndex);
      document.querySelector("#reader").scrollIntoView({ behavior: "smooth" });
    });
    details.append(section, name, source, openButton);
    card.append(photoWrap, details);
    fragment.append(card);
  });

  studentResults.replaceChildren(fragment);
  studentEmpty.hidden = matches.length > 0;
  studentResultSummary.textContent = matches.length
    ? `Showing ${matches.length} sample ${matches.length === 1 ? "student" : "students"}${query ? ` matching "${studentSearch.value.trim()}"` : sectionFilter ? " in this section" : ""}.`
    : "No sample students found.";
}

function openContents() {
  if (!contentsDialog.open) contentsDialog.showModal();
  contentsGrid.querySelector('[aria-current="page"]')?.scrollIntoView({ block: "nearest" });
}

function openZoom(items, index) {
  currentZoomItems = items;
  showZoomImage(index);
  if (!zoomDialog.open) zoomDialog.showModal();
}

function showZoomImage(index) {
  currentZoomIndex = (index + currentZoomItems.length) % currentZoomItems.length;
  const item = currentZoomItems[currentZoomIndex];
  zoomImage.src = item.src;
  zoomImage.alt = item.kind === "insert" ? item.label : `Zoomed view of ${item.label.toLowerCase()}`;
  zoomLabel.textContent = item.label.toUpperCase();
  zoomCaption.textContent = item.kind === "insert"
    ? `${item.author.toUpperCase()} · ${item.role.toUpperCase()}`
    : `MINDANAO & VISAYAS · ${item.label.toUpperCase()}`;
  const showSteps = currentZoomItems.length > 1;
  document.querySelector("#zoomPrevious").hidden = !showSteps;
  document.querySelector("#zoomNext").hidden = !showSteps;
}

function toggleFullscreen() {
  if (document.fullscreenElement) {
    document.exitFullscreen().catch(() => showError("Could not exit fullscreen."));
    return;
  }
  const request = document.querySelector("#bookStage").requestFullscreen;
  if (!request) {
    showError("Fullscreen is unavailable in this browser.");
    return;
  }
  request.call(document.querySelector("#bookStage")).catch(() => showError("Fullscreen is unavailable in this browser."));
}

function setTheme(theme) {
  document.documentElement.dataset.theme = theme;
  const isDark = theme === "dark";
  document.querySelector("#themeIcon").textContent = isDark ? "☀" : "☾";
  document.querySelector("#themeButton").setAttribute("aria-label", `Switch to ${isDark ? "light" : "dark"} theme`);
  document.querySelector('meta[name="theme-color"]').content = isDark ? "#17111d" : "#fbf8f1";
}

function updateScrollUI() {
  progressFrame = 0;
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  const progress = maxScroll > 0 ? Math.min(1, Math.max(0, window.scrollY / maxScroll)) : 0;
  document.querySelector("#scrollProgress").style.transform = `scaleX(${progress})`;
  document.querySelector("#scrollPercent").textContent = `${Math.round(progress * 100)}%`;
  document.querySelector("#backToTop").classList.toggle("visible", window.scrollY > 420);
}

function scheduleScrollUI() {
  if (!progressFrame) progressFrame = requestAnimationFrame(updateScrollUI);
}

function observeReveals() {
  const revealItems = document.querySelectorAll(".reveal");
  if (!("IntersectionObserver" in window)) {
    revealItems.forEach((item) => item.classList.add("in-view"));
    return;
  }
  const observer = new IntersectionObserver((entries, currentObserver) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("in-view");
        currentObserver.unobserve(entry.target);
      }
    });
  }, { threshold: 0.1 });
  revealItems.forEach((item) => observer.observe(item));
}

function setArchiveFilter(filter) {
  archiveFilter = filter;
  archiveVisible = ARCHIVE_PAGE_SIZE;
  document.querySelectorAll(".filter-tab").forEach((button) => {
    const active = button.dataset.filter === filter;
    button.classList.toggle("active", active);
    button.setAttribute("aria-pressed", String(active));
  });
  renderArchive();
}

previousButton.addEventListener("click", () => showPage(currentIndex - 1));
nextButton.addEventListener("click", () => showPage(currentIndex + 1));
pageSlider.addEventListener("input", (event) => showPage(Number(event.currentTarget.value), false));
document.querySelector("#openContents").addEventListener("click", openContents);
document.querySelector("#contentsButton").addEventListener("click", openContents);
document.querySelector("#closeContents").addEventListener("click", () => contentsDialog.close());
document.querySelector("#zoomButton").addEventListener("click", () => openZoom(pages, currentIndex));
document.querySelector("#coverButton").addEventListener("click", () => openZoom(pages, 0));
document.querySelector("#closeZoom").addEventListener("click", () => zoomDialog.close());
document.querySelector("#zoomPrevious").addEventListener("click", () => showZoomImage(currentZoomIndex - 1));
document.querySelector("#zoomNext").addEventListener("click", () => showZoomImage(currentZoomIndex + 1));
document.querySelector("#fullscreenButton").addEventListener("click", toggleFullscreen);
pageSearch.addEventListener("input", () => {
  archiveVisible = ARCHIVE_PAGE_SIZE;
  renderArchive();
});
loadMoreButton.addEventListener("click", () => {
  archiveVisible += ARCHIVE_PAGE_SIZE;
  renderArchive();
});
studentSearch.addEventListener("input", renderStudentDirectory);
studentSection.addEventListener("change", renderStudentDirectory);
studentRecordType.addEventListener("change", renderStudentDirectory);
document.querySelectorAll(".filter-tab").forEach((button) => {
  button.setAttribute("aria-pressed", String(button.classList.contains("active")));
  button.addEventListener("click", () => setArchiveFilter(button.dataset.filter));
});
document.querySelectorAll("[data-open-page]").forEach((button) => {
  button.addEventListener("click", () => {
    showPage(Number(button.dataset.openPage));
    document.querySelector("#reader").scrollIntoView({ behavior: "smooth" });
  });
});
document.querySelector("#backToTop").addEventListener("click", () => window.scrollTo({ top: 0, behavior: "smooth" }));
window.addEventListener("scroll", scheduleScrollUI, { passive: true });
window.addEventListener("resize", scheduleScrollUI);

document.querySelector("#themeButton").addEventListener("click", () => {
  setTheme(document.documentElement.dataset.theme === "dark" ? "light" : "dark");
});

document.querySelector("#menuButton").addEventListener("click", () => {
  mobileMenu.showModal();
  document.querySelector("#menuButton").setAttribute("aria-expanded", "true");
});
document.querySelector("#closeMenu").addEventListener("click", () => mobileMenu.close());
mobileMenu.querySelectorAll("a").forEach((link) => {
  link.addEventListener("click", () => {
    mobileMenu.close();
    document.querySelector("#menuButton").setAttribute("aria-expanded", "false");
  });
});
mobileMenu.addEventListener("close", () => document.querySelector("#menuButton").setAttribute("aria-expanded", "false"));

let pointerStartX = null;
const bookStage = document.querySelector("#bookStage");
bookStage.addEventListener("pointerdown", (event) => {
  if (event.pointerType === "touch") pointerStartX = event.clientX;
});
bookStage.addEventListener("pointerup", (event) => {
  if (pointerStartX === null) return;
  const distance = event.clientX - pointerStartX;
  if (Math.abs(distance) > 45) showPage(currentIndex + (distance < 0 ? 1 : -1));
  pointerStartX = null;
});
bookStage.addEventListener("pointercancel", () => { pointerStartX = null; });

pageImage.addEventListener("error", () => {
  const currentPage = pages[currentIndex];
  if (pageImage.getAttribute("src") === currentPage.thumb) showError(`Could not load ${currentPage.label}.`);
});

document.addEventListener("keydown", (event) => {
  if (event.altKey || event.ctrlKey || event.metaKey || contentsDialog.open || zoomDialog.open || mobileMenu.open) return;
  const activeTag = document.activeElement?.tagName;
  if (activeTag === "INPUT" || activeTag === "TEXTAREA" || activeTag === "SELECT") {
    if (event.key === "/" && document.activeElement !== pageSearch) return;
    return;
  }
  if (event.key === "ArrowRight" || event.key === "PageDown") showPage(currentIndex + 1);
  if (event.key === "ArrowLeft" || event.key === "PageUp") showPage(currentIndex - 1);
  if (event.key.toLowerCase() === "f") toggleFullscreen();
  if (event.key === "/" && !event.repeat) {
    event.preventDefault();
    pageSearch.focus();
    document.querySelector("#archive").scrollIntoView({ behavior: "smooth" });
  }
});

function initializeTheme() {
  let savedTheme = null;
  try {
    savedTheme = localStorage.getItem("maharlika-yearbook-theme");
  } catch (error) {
    console.warn("Could not read the saved theme preference.", error);
  }
  const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
  setTheme(savedTheme === "dark" || savedTheme === "light" ? savedTheme : systemTheme);

  document.querySelector("#themeButton").addEventListener("click", () => {
    try {
      localStorage.setItem("maharlika-yearbook-theme", document.documentElement.dataset.theme);
    } catch (error) {
      console.warn("Could not save the theme preference.", error);
    }
  });
}

createContents();
createInserts();
renderArchive();
renderStudentDirectory();
observeReveals();
initializeTheme();
showPage(0, false);
updateScrollUI();
