const params = new URLSearchParams(location.search);
let savedLanguage;
try { savedLanguage = localStorage.getItem("portfolio-language"); } catch {}
function showLanguage(value) {
  const language = value === "zh-CN" ? value : "en";
  document.documentElement.lang = language;
  document.querySelectorAll("[data-lang]").forEach(button => {
    button.setAttribute("aria-pressed", String(button.dataset.lang === language));
  });
  document.querySelectorAll("img[data-zh-alt]").forEach(image => {
    image.dataset.enAlt ??= image.alt;
    image.alt = language === "en" ? image.dataset.enAlt : image.dataset.zhAlt;
  });
  document.querySelectorAll('a[href*=".html"]').forEach(link => {
    const [destination, fragment] = link.getAttribute("href").split("#");
    link.href = destination.split("?")[0] + "?lang=" + language + (fragment ? "#" + fragment : "");
  });
}
showLanguage(params.get("lang") || savedLanguage);
document.querySelectorAll("[data-lang]").forEach(button => {
  button.addEventListener("click", () => {
    const language = button.dataset.lang;
    showLanguage(language);
    try { localStorage.setItem("portfolio-language", language); } catch {}
    try {
      const url = new URL(location.href);
      url.searchParams.set("lang", language);
      history.replaceState(null, "", url);
    } catch {}
  });
});
const compactHeader = matchMedia("(min-width: 931px)");
function updateHeader() {
  document.body.classList.toggle("compact", compactHeader.matches && scrollY >= 300);
}
addEventListener("scroll", updateHeader, {passive:true});
compactHeader.addEventListener("change", updateHeader);
updateHeader();
const sectionLinks = Array.from(document.querySelectorAll('nav a[href^="#"]'));
function markSection() {
  const offset = document.querySelector("header").offsetHeight + 32;
  const active = sectionLinks.map(link => document.querySelector(link.hash))
    .filter(section => section.getBoundingClientRect().top <= offset)
    .sort((a,b) => b.offsetTop-a.offsetTop)[0];
  const selected = location.hash && document.querySelector(location.hash);
  const target = selected && selected.getBoundingClientRect().top >= 0 &&
    selected.getBoundingClientRect().top < innerHeight ? selected : active;
  sectionLinks.forEach(link => {
    if (target && link.hash === "#" + target.id) link.setAttribute("aria-current","location");
    else link.removeAttribute("aria-current");
  });
}
if (sectionLinks.length) {
  addEventListener("scroll",markSection,{passive:true});
  addEventListener("hashchange",markSection);
  markSection();
}

// Keep long photo sequences in one row, with controls only when they overflow.
document.querySelectorAll(".story-strip").forEach((strip, index) => {
  const controls = document.createElement("div");
  controls.className = "strip-controls";
  strip.id = "photo-strip-" + (index + 1);
  const buttons = [
    { direction: -1, en: "Previous", zh: "上一组" },
    { direction: 1, en: "Next", zh: "下一组" }
  ].map(({direction, en, zh}) => {
    const button = document.createElement("button");
    button.type = "button";
    button.setAttribute("aria-controls", strip.id);
    for (const [lang, label] of [["en",en],["zh-CN",zh]]) {
      const span = document.createElement("span");
      span.lang = lang;
      span.textContent = label;
      button.append(span);
    }
    button.onclick = () => {
      const step = strip.children[1] ? strip.children[1].offsetLeft - strip.children[0].offsetLeft : strip.clientWidth;
      const amount = Math.max(1, Math.floor((strip.clientWidth + 10) / step)) * step;
      strip.scrollBy({left:direction * amount, behavior:matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth"});
    };
    controls.append(button);
    return button;
  });
  strip.after(controls);
  const update = () => {
    const end = strip.scrollWidth - strip.clientWidth;
    controls.hidden = end < 2;
    buttons[0].disabled = strip.scrollLeft < 1;
    buttons[1].disabled = strip.scrollLeft >= end - 1;
  };
  new ResizeObserver(update).observe(strip);
  strip.addEventListener("scroll",update,{passive:true});
  update();
});


document.querySelectorAll("video").forEach(video => {
  const bar = document.createElement("div");
  bar.className = "video-seek";
  const slider = document.createElement("input");
  slider.type = "range";
  slider.min = 0;
  slider.max = 0;
  slider.step = 0.1;
  slider.value = 0;
  slider.setAttribute("aria-label", "Playback position / 播放进度");
  const time = document.createElement("output");
  const format = seconds => Math.floor(seconds / 60) + ":" + String(Math.floor(seconds % 60)).padStart(2, "0");
  function update() {
    const duration = Number.isFinite(video.duration) ? video.duration : 0;
    slider.max = duration;
    slider.disabled = !duration;
    slider.value = video.currentTime;
    time.value = format(video.currentTime) + " / " + format(duration);
  }
  slider.addEventListener("input", () => { video.currentTime = Number(slider.value); });
  for (const event of ["loadedmetadata", "durationchange", "timeupdate", "seeked"]) {
    video.addEventListener(event, update);
  }
  bar.append(slider, time);
  video.after(bar);
  update();
});
