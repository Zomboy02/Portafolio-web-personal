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

/* Portada: conversaciones enredadas entran a un agente de IA y salen como un sistema ordenado */
const signal = document.getElementById("signal");
// Con tantas curvas finas, dibujar por CPU es más fluido en computadores sin gráfica dedicada
const pen = signal.getContext("2d", { willReadFrequently: true });
let barColor = "";
let barLight = "";
let signalWidth = 0;
let signalHeight = 0;
let threads = [];
let signalStart = 0;
let signalFrame = 0;
let signalVisible = false;
let agentShift = 0;
let pointerX = 0;
let pointerForce = 0;
let pointerInside = false;

function buildSignal() {
  const scale = Math.min(1.5, window.devicePixelRatio || 1);
  signalWidth = signal.clientWidth;
  signalHeight = signal.clientHeight;
  signal.width = Math.round(signalWidth * scale);
  signal.height = Math.round(signalHeight * scale);
  pen.setTransform(scale, 0, 0, scale, 0, 0);
  const total = signalWidth < 700 ? 20 : 31;
  threads = Array.from({ length: total }, function (_, index) {
    // Números fijos por hilo: parecen al azar, pero el dibujo es siempre el mismo
    const random = function (seed) { const n = Math.sin((index + 1) * seed) * 43758.5453; return n - Math.floor(n); };
    return {
      turn: index / total * Math.PI * 2,
      slot: (index - (total - 1) / 2) / (total - 1),
      wide: 0.6 + random(12.99) * 0.9,
      phaseA: random(78.23) * 6.28,
      phaseB: random(37.72) * 6.28,
      trip: random(93.98)
    };
  });
}

/* Altura de un hilo en x: enredado a la izquierda, esfera en el centro y recto a la derecha */
function threadY(thread, x, t, center, radius) {
  const middle = signalHeight / 2;
  const entry = center - radius;
  const exit = center + radius;
  if (x < entry) {
    const away = Math.min(1, (entry - x) / (signalWidth * 0.3));
    const open = away * away * (3 - 2 * away);
    const near = Math.exp(-Math.pow((x - pointerX) / 120, 2)) * pointerForce;
    const tangle = 0.56 * Math.sin(x * 0.0075 * thread.wide + t * 0.55 + thread.phaseA) + 0.44 * Math.sin(x * 0.017 * thread.wide - t * 0.8 + thread.phaseB);
    return middle + open * signalHeight * 0.4 * tangle * (1 + near * 0.35);
  }
  if (x <= exit) {
    return middle + Math.cos(thread.turn + t * 0.45) * Math.sqrt(Math.max(0, radius * radius - (x - center) * (x - center)));
  }
  const away = Math.min(1, (x - exit) / (signalWidth * 0.14));
  return middle + away * away * (3 - 2 * away) * thread.slot * signalHeight * 0.72;
}

function drawSignal(time, still) {
  const t = still ? 3 : time / 1000;
  const radius = Math.min(signalHeight * 0.4, signalWidth * 0.19);
  if (!still) {
    pointerForce += ((pointerInside ? 1 : 0) - pointerForce) * 0.06;
    agentShift += ((pointerInside ? (pointerX - signalWidth / 2) * 0.22 : 0) - agentShift) * 0.05;
  }
  const center = signalWidth / 2 + agentShift;
  // Al abrir la página, los hilos avanzan de izquierda a derecha
  const progress = still ? 1 : Math.min(1, (time - signalStart) / 1700);
  const reach = signalWidth * (1 - Math.pow(1 - progress, 3));
  const small = signalWidth < 700;

  pen.clearRect(0, 0, signalWidth, signalHeight);
  threads.forEach(function (thread) {
    const depth = (Math.sin(thread.turn + t * 0.45) + 1) / 2;
    pen.beginPath();
    for (let x = 0; x <= reach + 7; x += 7) pen.lineTo(x, threadY(thread, x, t, center, radius));
    pen.globalAlpha = 0.3 + depth * 0.7;
    pen.lineWidth = 0.9 + depth * 0.7;
    pen.strokeStyle = barColor;
    pen.stroke();
  });

  // Mensajes: entran sueltos y salen en columnas
  pen.fillStyle = barLight;
  pen.globalAlpha = 1;
  const entry = center - radius;
  const exit = center + radius + signalWidth * 0.14;
  const gap = small ? 34 : 58;
  threads.forEach(function (thread, index) {
    if (index % 2 === 0) {
      const x = (thread.trip + t * 0.05 * thread.wide) % 1 * entry;
      if (x < reach) {
        pen.beginPath();
        pen.arc(x, threadY(thread, x, t, center, radius), small ? 1.8 : 2.6, 0, 6.3);
        pen.fill();
      }
    }
    if (index % 5 === 0) {
      const size = small ? 4 : 6;
      for (let x = exit + t * 26 % gap; x < Math.min(reach, signalWidth); x += gap) {
        pen.globalAlpha = Math.min(1, (x - exit) / gap);
        pen.fillRect(x - size / 2, threadY(thread, x, t, center, radius) - size / 2, size, size);
      }
      pen.globalAlpha = 1;
    }
  });
}

function animateSignal(time) {
  if (!signalStart) signalStart = time;
  drawSignal(time, false);
  signalFrame = signalVisible ? requestAnimationFrame(animateSignal) : 0;
}

function playSignal() {
  if (!threads.length) buildSignal();
  if (reducedMotion) {
    drawSignal(0, true);
  } else if (signalVisible && !signalFrame) {
    signalFrame = requestAnimationFrame(animateSignal);
  }
}

window.addEventListener("resize", function () {
  if (signal.clientWidth === signalWidth && signal.clientHeight === signalHeight) return;
  buildSignal();
  playSignal();
});
new IntersectionObserver(function (entries) {
  signalVisible = entries[0].isIntersecting;
  playSignal();
}).observe(signal);

/* El agente se inclina hacia el mouse */
const cover = document.getElementById("top");
["pointermove", "pointerdown"].forEach(function (type) {
  cover.addEventListener(type, function (event) {
    pointerInside = true;
    pointerX = event.clientX - signal.getBoundingClientRect().left;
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

const deviceDark = matchMedia("(prefers-color-scheme: dark)");

function deviceTheme() {
  return deviceDark.matches ? "dark" : "light";
}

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
  barLight = "#ffffff";
  playSignal();
  if (!voiceFrame) drawVoice(0);
}

themeSwitch.addEventListener("click", function () {
  const theme = document.documentElement.dataset.theme === "dark" ? "light" : "dark";
  setTheme(theme);
  // Si vuelve al tema de su dispositivo, la página lo sigue de nuevo
  savePreference("theme", theme === deviceTheme() ? "" : theme);
});
setTheme(document.documentElement.dataset.theme || "light");

// Sigue los cambios del dispositivo mientras el visitante no haya elegido un tema
deviceDark.addEventListener("change", function () {
  if (!readPreference("theme")) setTheme(deviceTheme());
});

/* Pie de página: el año cambia solo cada enero */
document.getElementById("year").textContent = new Date().getFullYear();
