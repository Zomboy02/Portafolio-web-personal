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
let waveEnergy = 0;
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
  waveEnergy = 1;
  addBubble(button.textContent, "bubble mine");
  const typing = addBubble("<i></i><i></i><i></i><i></i>", "bubble typing");
  typing.setAttribute("aria-hidden", "true");
  // En celulares la conversación queda debajo de las preguntas: se acerca a la vista
  chatLog.scrollIntoView({ block: "nearest" });

  setTimeout(function () {
    typing.remove();
    addBubble(answers[document.documentElement.lang][button.dataset.answer], "bubble");
    answering = false;
  }, reducedMotion ? 0 : 900);
});

/* Onda de voz: reacciona al mouse y a las preguntas del chat */
const wave = document.getElementById("wave");
const pen = wave.getContext("2d");
let pointerX = -1000;
let waveVisible = false;
let waveFrame = 0;

function drawWave(time) {
  const width = wave.clientWidth;
  const height = wave.clientHeight;
  const scale = window.devicePixelRatio || 1;
  if (wave.width !== Math.round(width * scale) || wave.height !== Math.round(height * scale)) {
    wave.width = Math.round(width * scale);
    wave.height = Math.round(height * scale);
  }
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  pen.clearRect(0, 0, width, height);
  pen.fillStyle = "#f9fbff";
  if (document.documentElement.dataset.theme === "dark") {
    const neon = pen.createLinearGradient(0, 0, width, 0);
    neon.addColorStop(0, "#22e6ff");
    neon.addColorStop(0.55, "#4d7dff");
    neon.addColorStop(1, "#ff4fd8");
    pen.fillStyle = neon;
  }

  const step = 14;
  const t = time / 1000;
  for (let x = step / 4; x < width; x += step) {
    const voice = Math.abs(Math.sin(x * 0.021 + t * 0.9) * Math.sin(x * 0.0057 - t * 0.4) + 0.35 * Math.sin(x * 0.09 + t * 1.7));
    const near = Math.exp(-Math.pow((x - pointerX) / 90, 2));
    const level = Math.min(1, 0.1 + voice * (0.5 + waveEnergy * 0.4) + near * 0.4);
    const bar = level * (height - 6);
    pen.beginPath();
    pen.roundRect(x, height - bar, step / 2, bar + 10, step / 4);
    pen.fill();
  }
  waveEnergy *= 0.985;
}

function animateWave(time) {
  drawWave(time);
  waveFrame = waveVisible ? requestAnimationFrame(animateWave) : 0;
}

if (reducedMotion) {
  drawWave(2000);
  window.addEventListener("resize", function () { drawWave(2000); });
} else {
  new IntersectionObserver(function (entries) {
    waveVisible = entries[0].isIntersecting;
    if (waveVisible && !waveFrame) waveFrame = requestAnimationFrame(animateWave);
  }).observe(wave);
  window.addEventListener("pointermove", function (event) { pointerX = event.clientX; });
}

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
  menuLinks.forEach(function (link) { link.dataset.text = link.textContent; });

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
  document.querySelector('meta[name="theme-color"]').content = dark ? "#070c1d" : "#0b2a66";
  if (reducedMotion) drawWave(2000);
}

themeSwitch.addEventListener("click", function () {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  savePreference("theme", theme);
});
setTheme(document.documentElement.dataset.theme || "light");
