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

/* Preguntas de la portada: edita aquí las respuestas y el enlace que las acompaña */
const answers = {
  es: {
    trabajo: ["Implemento IA conversacional, agentes de voz, CRM y automatización comercial. Hoy soy Ingeniero de IA – Implementador en Growtek AI y trabajo en remoto desde Colombia.", "Ver mi experiencia"],
    proceso: ["Empiezo por el diagnóstico del negocio. Luego configuro los canales, el agente y el CRM, hago pruebas y salgo a producción. Después mido con KPIs como contactabilidad, conversión y tiempos de respuesta.", "Ver el proyecto"],
    herramientas: ["Meta Business Suite y Meta for Developers para los canales, Twilio y Retell AI para la voz, y OpenAI para el agente de atención. También uso Python, SQL y JavaScript.", "Ver mis habilidades"],
    estudio: ["La Especialización en Inteligencia Artificial en UNIMINUTO: Machine Learning, Deep Learning y procesamiento de lenguaje natural. Termino en junio de 2027.", "Ver mi educación"]
  },
  en: {
    trabajo: ["I implement conversational AI, voice agents, CRM and sales automation. I'm currently an AI Engineer (Implementation) at Growtek AI, working remotely from Colombia.", "See my experience"],
    proceso: ["I start by assessing the business. Then I set up the channels, the agent and the CRM, run tests and go live. After that I measure KPIs such as contact rate, conversion and response times.", "See the project"],
    herramientas: ["Meta Business Suite and Meta for Developers for the channels, Twilio and Retell AI for voice, and OpenAI for the customer service agent. I also use Python, SQL and JavaScript.", "See my skills"],
    estudio: ["A postgraduate specialization in Artificial Intelligence at UNIMINUTO: Machine Learning, Deep Learning and natural language processing. I finish in June 2027.", "See my education"]
  }
};
const answerLinks = { trabajo: "#experience", proceso: "#projects", herramientas: "#skills", estudio: "#education" };

/* Recorrido de una pregunta, en milisegundos: llega al agente, sale la respuesta y termina el pulso */
const TRAVEL = 850;
const REPLY = 1450;
const PULSE = 2400;

const questionButtons = document.querySelectorAll("#questions button");
const answerTitle = document.getElementById("answer_title");
const answerText = document.getElementById("answer_text");
const answerLink = document.getElementById("answer_link");
const typing = document.getElementById("typing");
const traveler = document.getElementById("traveler");
let askedButton = null;
let askedAt = 0;
let answerTimer = 0;
let motionPaused = false;

/* Se vuelve a llamar al cambiar de idioma, para traducir también la respuesta visible */
function showAnswer() {
  if (!askedButton) return;
  const key = askedButton.dataset.answer;
  const [text, linkText] = answers[document.documentElement.lang][key];
  const waiting = answerTimer !== 0;
  answerTitle.textContent = askedButton.textContent;
  answerText.textContent = waiting ? "" : text;
  typing.hidden = !waiting;
  answerLink.hidden = waiting;
  answerLink.textContent = linkText;
  answerLink.href = answerLinks[key];
}

function finishAnswer() {
  clearTimeout(answerTimer);
  answerTimer = 0;
  showAnswer();
  // En celulares se baja a la respuesta solo cuando llega, para no tapar el recorrido
  document.getElementById("answer").scrollIntoView({ block: "nearest" });
}

document.getElementById("questions").addEventListener("click", function (event) {
  const button = event.target.closest("button");
  if (!button) return;
  askedButton = button;
  questionButtons.forEach(function (other) { other.setAttribute("aria-pressed", String(other === button)); });
  // El texto inicial ya no se traduce solo: desde aquí lo maneja showAnswer
  [answerTitle, answerText].forEach(function (element) { element.removeAttribute("data-en"); });

  clearTimeout(answerTimer);
  if (reducedMotion || motionPaused) {
    finishAnswer();
  } else {
    traveler.textContent = button.textContent;
    askedAt = performance.now();
    answerTimer = setTimeout(finishAnswer, REPLY);
    showAnswer();
  }
  button.scrollIntoView({ block: "nearest", inline: "center" });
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
let signalFrame = 0;
let signalVisible = false;
let lastTime = 0;
// Con movimiento reducido se dibuja una sola imagen, ya completa
let clock = reducedMotion ? 3000 : 0;
let spin = reducedMotion ? 1.35 : 0;
let charge = 0;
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
    return middle + Math.cos(thread.turn + spin) * Math.sqrt(Math.max(0, radius * radius - (x - center) * (x - center)));
  }
  const away = Math.min(1, (x - exit) / (signalWidth * 0.14));
  return middle + away * away * (3 - 2 * away) * thread.slot * signalHeight * 0.72;
}

/* La pregunta avanza por los hilos y se encoge al entrar al agente */
function moveTraveler(elapsed, center) {
  if (elapsed >= TRAVEL) {
    traveler.style.opacity = 0;
    return;
  }
  const p = elapsed / TRAVEL;
  const start = Math.min(center, traveler.offsetWidth / 2 + 20);
  const x = start + (center - start) * p * p * (3 - 2 * p);
  const y = signalHeight / 2 - Math.sin(p * 5) * signalHeight * 0.14 * (1 - p);
  traveler.style.opacity = Math.min(1, p * 8, (1 - p) * 6);
  traveler.style.transform = "translate(" + x + "px, " + y + "px) translate(-50%, -50%) scale(" + (1 - p * p * p * 0.75) + ")";
}

function drawSignal() {
  const t = clock / 1000;
  const elapsed = askedAt ? performance.now() - askedAt : Infinity;
  const radius = Math.min(signalHeight * 0.4, signalWidth * 0.19) * (1 + charge * 0.08);
  const center = signalWidth / 2 + agentShift;
  // Al abrir la página, los hilos avanzan de izquierda a derecha
  const reach = signalWidth * (1 - Math.pow(1 - Math.min(1, clock / 1100), 3));
  const small = signalWidth < 700;

  pen.clearRect(0, 0, signalWidth, signalHeight);
  // El agente se enciende mientras prepara la respuesta
  if (charge > 0.01) {
    pen.globalAlpha = charge * 0.5;
    pen.fillStyle = barColor;
    pen.beginPath();
    pen.arc(center, signalHeight / 2, radius, 0, 6.3);
    pen.fill();
  }
  threads.forEach(function (thread) {
    const depth = (Math.sin(thread.turn + spin) + 1) / 2;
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
  const size = small ? 4 : 6;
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
      for (let x = exit + t * 26 % gap; x < Math.min(reach, signalWidth); x += gap) {
        pen.globalAlpha = Math.min(1, (x - exit) / gap);
        pen.fillRect(x - size / 2, threadY(thread, x, t, center, radius) - size / 2, size, size);
      }
      pen.globalAlpha = 1;
    }
  });

  // La respuesta sale del agente como un frente ordenado
  if (elapsed > REPLY && elapsed < PULSE) {
    const p = (elapsed - REPLY) / (PULSE - REPLY);
    const x = center + radius + p * (signalWidth - center - radius);
    threads.forEach(function (thread, index) {
      // Trazos con estela, uno de cada dos hilos
      if (index % 2) return;
      for (let tail = 0; tail < 6; tail++) {
        const back = Math.max(center + radius, x - tail * size * 2);
        pen.globalAlpha = Math.min(1, (1 - p) * 3) * (1 - tail / 6);
        pen.fillRect(back, threadY(thread, back, t, center, radius) - 1.5, size * 2, 3);
      }
    });
  }
  moveTraveler(elapsed, center);
}

function animateSignal(time) {
  // Tras una pausa o al volver a la portada, el dibujo sigue donde iba
  const step = lastTime ? Math.min(50, time - lastTime) : 16;
  lastTime = time;
  const elapsed = askedAt ? performance.now() - askedAt : Infinity;
  const thinking = elapsed > TRAVEL - 100 && elapsed < REPLY + 150;
  clock += step;
  charge += ((thinking ? 1 : 0) - charge) * 0.12;
  spin += step / 1000 * (0.45 + charge * 3);
  pointerForce += ((pointerInside ? 1 : 0) - pointerForce) * 0.06;
  agentShift += ((pointerInside ? (pointerX - signalWidth / 2) * 0.22 : 0) - agentShift) * 0.05;
  drawSignal();
  signalFrame = signalVisible && !motionPaused ? requestAnimationFrame(animateSignal) : 0;
}

function playSignal() {
  if (!threads.length) buildSignal();
  if (reducedMotion || motionPaused) {
    drawSignal();
  } else if (signalVisible && !signalFrame) {
    lastTime = 0;
    signalFrame = requestAnimationFrame(animateSignal);
  }
}

window.addEventListener("resize", function () {
  if (signal.clientWidth === signalWidth && signal.clientHeight === signalHeight) return;
  buildSignal();
  playSignal();
});
new IntersectionObserver(function (entries) {
  signalVisible = entries[entries.length - 1].isIntersecting;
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

/* Botón para detener las animaciones de la página */
const motionSwitch = document.getElementById("motion_switch");
motionSwitch.hidden = reducedMotion;
function labelMotionSwitch() {
  const english = document.documentElement.lang === "en";
  motionSwitch.setAttribute("aria-label", motionPaused ? (english ? "Play animations" : "Reanudar animaciones") : (english ? "Pause animations" : "Pausar animaciones"));
}
motionSwitch.addEventListener("click", function () {
  motionPaused = !motionPaused;
  document.documentElement.classList.toggle("paused", motionPaused);
  labelMotionSwitch();
  if (motionPaused) {
    cancelAnimationFrame(signalFrame);
    signalFrame = 0;
    askedAt = 0;
    charge = 0;
    // Si había una respuesta en camino, se muestra de una vez
    if (answerTimer) finishAnswer();
  }
  playSignal();
});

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
  showAnswer();
  labelMotionSwitch();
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
