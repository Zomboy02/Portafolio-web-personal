const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/* Botón de inicio: el menú queda fijo arriba, así que se sube al comienzo de la página */
document.querySelector('.iconbutton a').addEventListener("click", function (event) {
  event.preventDefault();
  window.scrollTo({ top: 0, behavior: reducedMotion ? "auto" : "smooth" });
});

/* El botón de inicio aparece al bajar, para no tapar el texto del comienzo */
function toggleHomeButton() {
  document.querySelector(".iconbutton").classList.toggle("at_top", window.scrollY < 300);
}
window.addEventListener("scroll", toggleHomeButton, { passive: true });
toggleHomeButton();

/* Menú: marca la sección que se está viendo */
const menuLinks = document.querySelectorAll(".topmenu");
const menuSections = Array.from(menuLinks, function (link) {
  return document.querySelector(link.getAttribute("href"));
});

/* La última sección es corta y puede no llegar arriba: se marca al tocar el final de la página */
function markSection() {
  const line = window.innerHeight * 0.3;
  const atEnd = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 2;
  menuLinks.forEach(function (link, index) {
    const box = menuSections[index].getBoundingClientRect();
    const current = atEnd ? index === menuLinks.length - 1 : box.top <= line && box.bottom > line;
    if (current) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}
window.addEventListener("scroll", markSection, { passive: true });
window.addEventListener("resize", markSection);
markSection();

/* Chat: edita aquí las respuestas */
const answers = {
  es: {
    trabajo: "Implemento IA conversacional, agentes de voz, CRM y automatización comercial. Hoy soy Ingeniero de IA – Implementador en Growtek AI y trabajo en remoto desde Colombia.",
    proceso: "Empiezo por el diagnóstico del negocio. Luego configuro los canales, el agente y el CRM, hago pruebas y salgo a producción. Después mido con KPIs como contactabilidad, conversión y tiempos de respuesta.",
    herramientas: "Meta Business Suite y Meta for Developers para los canales, Twilio y Retell AI para la voz, y OpenAI para el agente de atención. También uso Python, SQL y JavaScript.",
    estudio: "La Especialización en Inteligencia Artificial en UNIMINUTO: Machine Learning, Deep Learning y procesamiento de lenguaje natural. Termino en junio de 2027.",
    contacto: 'Escríbeme a <a href="mailto:afibarra96@gmail.com">afibarra96@gmail.com</a> o búscame en <a href="https://www.linkedin.com/in/pipeibarra" target="_blank" rel="noopener">LinkedIn</a>.'
  },
  en: {
    trabajo: "I implement conversational AI, voice agents, CRM and sales automation. I'm currently an AI Engineer (Implementation) at Growtek AI, working remotely from Colombia.",
    proceso: "I start by assessing the business. Then I set up the channels, the agent and the CRM, run tests and go live. After that I measure KPIs such as contact rate, conversion and response times.",
    herramientas: "Meta Business Suite and Meta for Developers for the channels, Twilio and Retell AI for voice, and OpenAI for the customer service agent. I also use Python, SQL and JavaScript.",
    estudio: "A postgraduate specialization in Artificial Intelligence at UNIMINUTO: Machine Learning, Deep Learning and natural language processing. I finish in June 2027.",
    contacto: 'Email me at <a href="mailto:afibarra96@gmail.com">afibarra96@gmail.com</a> or find me on <a href="https://www.linkedin.com/in/pipeibarra" target="_blank" rel="noopener">LinkedIn</a>.'
  }
};

const chatLog = document.getElementById("chat_log");
let answering = false;

function addBubble(html, className) {
  const bubble = document.createElement("div");
  bubble.className = className;
  bubble.innerHTML = html;
  chatLog.appendChild(bubble);
  chatLog.scrollTop = chatLog.scrollHeight;
  return bubble;
}

document.getElementById("questions").addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button || answering) return;

  answering = true;
  if (!reducedMotion && !voiceFrame) voiceFrame = requestAnimationFrame(animateVoice);
  addBubble(button.textContent, "bubble mine");
  const typing = addBubble("<i></i><i></i><i></i><i></i>", "bubble typing");
  typing.setAttribute("aria-hidden", "true");
  // En celulares la conversación queda debajo de las preguntas: se acerca a la vista
  chatLog.parentNode.scrollIntoView({ block: "nearest" });

  setTimeout(function () {
    typing.remove();
    addBubble(answers[document.documentElement.lang][button.dataset.answer], "bubble");
    answering = false;
  }, reducedMotion ? 0 : 900);
});

/* Nombre de la portada: se dibuja con barras de voz que reaccionan al mouse */
const wave = document.getElementById("wave");
const pen = wave.getContext("2d");
const nameMargin = 26;
let nameBars = [];
let nameReady = false;
let nameStart = 0;
let nameLine = 0;
let nameWidth = 0;
let barColor = "";
let barLight = "";
let pointerX = -1000;
let pointerForce = 0;
let pointerInside = false;
let waveVisible = false;
let waveFrame = 0;

/* Convierte el nombre en columnas: cada barra es un tramo vertical de una letra */
function buildName() {
  const width = wave.clientWidth;
  const height = wave.clientHeight;
  const scale = window.devicePixelRatio || 1;
  wave.width = Math.round(width * scale);
  wave.height = Math.round(height * scale);
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  nameWidth = width;

  const lines = width < 700 ? ["FELIPE", "IBARRA"] : ["FELIPE IBARRA"];
  const space = lines.length > 1 ? 18 : 0;
  nameLine = (height - nameMargin * 2 - space * (lines.length - 1)) / lines.length;
  const paper = document.createElement("canvas");
  paper.width = width;
  paper.height = height;
  const ink = paper.getContext("2d", { willReadFrequently: true });
  lines.forEach(function (line, index) {
    ink.font = "600 200px Archivo, Arial, sans-serif";
    const size = ink.measureText(line);
    const stretchX = width / (size.actualBoundingBoxLeft + size.actualBoundingBoxRight);
    const stretchY = nameLine / size.actualBoundingBoxAscent;
    const bottom = nameMargin + (index + 1) * nameLine + index * space;
    ink.setTransform(stretchX, 0, 0, stretchY, size.actualBoundingBoxLeft * stretchX, bottom);
    ink.fillText(line, 0, 0);
  });

  const pixels = ink.getImageData(0, 0, width, height).data;
  const step = width < 700 ? 4 : 5.5;
  nameBars = [];
  for (let x = step / 2; x < width; x += step) {
    let from = -1;
    for (let y = 0; y <= height; y++) {
      const filled = y < height && pixels[(y * width + Math.floor(x)) * 4 + 3] > 127;
      if (filled && from < 0) from = y;
      if (!filled && from >= 0) {
        const line = Math.min(lines.length - 1, Math.floor((from - nameMargin + space / 2) / (nameLine + space)));
        nameBars.push({ x: x, from: from, to: y, middle: nameMargin + line * (nameLine + space) + nameLine / 2 });
        from = -1;
      }
    }
  }
  wave.dataset.barWidth = width < 700 ? 2.4 : 3.4;
}

function drawName(time, still) {
  const t = time / 1000;
  const barWidth = Number(wave.dataset.barWidth);
  pointerForce += ((pointerInside ? 1 : 0) - pointerForce) * 0.08;
  pen.clearRect(0, 0, nameWidth, wave.clientHeight);
  nameBars.forEach(function (bar) {
    // Al abrir la página, una onda de voz se convierte en el nombre de izquierda a derecha
    const progress = still ? 1 : Math.min(1, Math.max(0, (time - nameStart - bar.x / nameWidth * 700) / 900));
    const shape = 1 - Math.pow(1 - progress, 4);
    const voice = nameLine * (0.04 + 0.3 * Math.abs(Math.sin(bar.x * 0.03 + t * 5) * Math.sin(bar.x * 0.011 - t * 2)));
    const near = still ? 0 : Math.exp(-Math.pow((bar.x - pointerX) / 80, 2)) * pointerForce;
    const move = still ? 0 : Math.sin(bar.x * 0.012 - t * 1.4) * 2 + Math.sin(bar.x * 0.4 + t * 7) * near * nameMargin * 0.85;
    const top = bar.middle - voice + (bar.from - bar.middle + voice) * shape + move;
    const bottom = bar.middle + voice + (bar.to - bar.middle - voice) * shape + move;
    pen.fillStyle = near > 0.3 ? barLight : barColor;
    pen.fillRect(bar.x - barWidth / 2, top, barWidth, bottom - top);
  });
}

function animateName(time) {
  if (!nameStart) nameStart = time;
  drawName(time, false);
  waveFrame = waveVisible ? requestAnimationFrame(animateName) : 0;
}

function playName() {
  if (!nameReady) return;
  if (reducedMotion) {
    drawName(0, true);
  } else if (waveVisible && !waveFrame) {
    waveFrame = requestAnimationFrame(animateName);
  }
}

function prepareName() {
  nameReady = true;
  buildName();
  playName();
}
document.fonts.load("600 200px Archivo", "FELIPE").then(prepareName, prepareName);

window.addEventListener("resize", function () {
  if (!nameReady || wave.clientWidth === nameWidth) return;
  buildName();
  playName();
});
new IntersectionObserver(function (entries) {
  waveVisible = entries[0].isIntersecting;
  playName();
}).observe(wave);

const cover = document.getElementById("top");
["pointermove", "pointerdown"].forEach(function (type) {
  cover.addEventListener(type, function (event) {
    pointerInside = true;
    pointerX = event.clientX - wave.getBoundingClientRect().left;
  });
});
["pointerleave", "pointercancel"].forEach(function (type) {
  cover.addEventListener(type, function () { pointerInside = false; });
});

/* Voz del chat: se mueve mientras llega la respuesta */
const voice = document.getElementById("voice");
const voicePen = voice.getContext("2d");
let voiceEnergy = 0;
let voiceFrame = 0;

function drawVoice(time) {
  const width = voice.clientWidth;
  const height = voice.clientHeight;
  const scale = window.devicePixelRatio || 1;
  voice.width = Math.round(width * scale);
  voice.height = Math.round(height * scale);
  voicePen.setTransform(scale, 0, 0, scale, 0, 0);
  voicePen.fillStyle = barColor === "#ffffff" ? "#1740ff" : barColor;
  const t = time / 1000;
  for (let x = 1; x < width; x += 6) {
    const level = Math.abs(Math.sin(x * 0.05 + t * 6) * Math.sin(x * 0.017 - t * 3));
    const bar = 3 + voiceEnergy * level * (height - 3);
    voicePen.fillRect(x, (height - bar) / 2, 3, bar);
  }
}

function animateVoice(time) {
  voiceEnergy = answering ? Math.min(1, voiceEnergy + 0.08) : voiceEnergy * 0.95;
  if (voiceEnergy < 0.01) voiceEnergy = 0;
  drawVoice(time);
  voiceFrame = voiceEnergy ? requestAnimationFrame(animateVoice) : 0;
}
window.addEventListener("resize", function () { if (!voiceFrame) drawVoice(0); });

/* Menú en celulares */
const menuSwitch = document.getElementById("menu_switch");
function openMenu(open) {
  document.getElementById("menu").classList.toggle("open", open);
  menuSwitch.setAttribute("aria-expanded", String(open));
}
menuSwitch.addEventListener("click", function () {
  openMenu(menuSwitch.getAttribute("aria-expanded") !== "true");
});
document.getElementById("menu").addEventListener("click", function (event) {
  if (event.target.closest("a")) openMenu(false);
});
document.addEventListener("keydown", function (event) {
  if (event.key !== "Escape" || menuSwitch.getAttribute("aria-expanded") !== "true") return;
  openMenu(false);
  menuSwitch.focus();
});

/* Preferencias del visitante: se guardan en su navegador */
function savePreference(name, value) {
  try { localStorage.setItem(name, value); } catch (e) { /* sin almacenamiento: dura solo esta visita */ }
}
function readPreference(name) {
  try { return localStorage.getItem(name); } catch (e) { return null; }
}

/* Idioma: el español está en el HTML y el inglés en los atributos data-en, data-en-label, data-en-alt y data-en-href */
const langSwitch = document.getElementById("lang_switch");
const pageTexts = {
  es: { title: document.title, description: document.querySelector('meta[name="description"]').content },
  en: { title: "Felipe Ibarra - Portfolio", description: "Felipe Ibarra, Systems Engineer. I implement conversational AI, voice agents, CRM and sales automation." }
};

function translate(attribute, read, write) {
  const english = document.documentElement.lang === "en";
  document.querySelectorAll("[" + attribute + "]").forEach(function (element) {
    const spanish = attribute.replace("data-en", "data-es");
    if (!element.hasAttribute(spanish)) element.setAttribute(spanish, read(element));
    write(element, element.getAttribute(english ? attribute : spanish));
  });
}

function setLanguage(lang) {
  document.documentElement.lang = lang;
  translate("data-en", function (e) { return e.textContent; }, function (e, text) { e.textContent = text; });
  translate("data-en-label", function (e) { return e.getAttribute("aria-label"); }, function (e, text) { e.setAttribute("aria-label", text); });
  translate("data-en-alt", function (e) { return e.alt; }, function (e, text) { e.alt = text; });
  translate("data-en-href", function (e) { return e.getAttribute("href"); }, function (e, url) { e.setAttribute("href", url); });
  document.title = pageTexts[lang].title;
  document.querySelector('meta[name="description"]').content = pageTexts[lang].description;

  const other = lang === "es" ? "en" : "es";
  langSwitch.textContent = other.toUpperCase();
  langSwitch.lang = other;
  langSwitch.setAttribute("aria-label", other === "en" ? "View this page in English" : "Ver esta página en español");
}

langSwitch.addEventListener("click", function () {
  const lang = document.documentElement.lang === "es" ? "en" : "es";
  setLanguage(lang);
  savePreference("lang", lang);
  // La dirección queda lista para compartir en ese idioma
  const url = new URL(window.location.href);
  url.searchParams.set("lang", lang);
  history.replaceState(null, "", url);
});

/* Un enlace con ?lang=en o ?lang=es manda sobre lo guardado */
const askedLanguage = new URLSearchParams(window.location.search).get("lang") || readPreference("lang");
setLanguage(askedLanguage === "en" ? "en" : "es");
markSection();

/* Tema claro u oscuro */
const themeSwitch = document.getElementById("theme_switch");

function setTheme(theme) {
  const dark = theme === "dark";
  if (dark) {
    document.documentElement.dataset.theme = "dark";
  } else {
    delete document.documentElement.dataset.theme;
  }
  themeSwitch.setAttribute("aria-pressed", String(dark));
  document.querySelector('meta[name="theme-color"]').content = dark ? "#060810" : "#1740ff";
  barColor = dark ? "#2b68ff" : "#ffffff";
  barLight = dark ? "#a9c2ff" : "#9db4ff";
  playName();
  if (!voiceFrame) drawVoice(0);
}

themeSwitch.addEventListener("click", function () {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  savePreference("theme", theme);
});
setTheme(document.documentElement.dataset.theme || "light");
