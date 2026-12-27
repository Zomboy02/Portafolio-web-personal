function addRecommendation() {
  // Get the message of the new recommendation
  let recommendation = document.getElementById("new_recommendation");
  let recommender = document.getElementById("recommender_name");
  let error = document.getElementById("form_error");
  // If the user has left a recommendation, display a pop-up
  if (recommendation.value != null && recommendation.value.trim() != "") {
    console.log("New recommendation added");
    error.textContent = "";
    //Call showPopup here
    showPopup(true);

    // Create a new 'recommendation' element and set it's value to the user's message
    var element = document.createElement("div");
    element.setAttribute("class","recommendation");
    element.innerHTML = "<span>&#8220;</span><q></q><span>&#8221;</span>";
    // El mensaje se agrega como texto, para que nadie pueda insertar código en la página
    element.querySelector("q").replaceWith(" " + recommendation.value.trim() + "\u00a0");
    if (recommender.value.trim() != "") {
      var author = document.createElement("cite");
      author.textContent = recommender.value.trim();
      element.appendChild(author);
    }
    // Add this element to the end of the list of recommendations
    document.getElementById("all_recommendations").appendChild(element);

    // Reset the value of the textarea
    recommendation.value = "";
    recommender.value = "";
  } else {
    error.textContent = "Escribe un mensaje antes de enviar.";
    recommendation.focus();
  }
}

function showPopup(bool) {
  if (bool) {
    document.getElementById('popup').style.visibility = 'visible'
    document.querySelector('#popup button').focus()
  } else {
    document.getElementById('popup').style.visibility = 'hidden'
  }
}

document.addEventListener("keydown", function (event) {
  if (event.key === "Escape") showPopup(false);
});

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
menuLinks.forEach(function (link) {
  link.dataset.text = link.textContent;
});

const sectionObserver = new IntersectionObserver(function (entries) {
  entries.forEach(function (entry) {
    const link = document.querySelector('.topmenu[href="#' + entry.target.id + '"]');
    if (entry.isIntersecting) {
      link.setAttribute("aria-current", "true");
    } else {
      link.removeAttribute("aria-current");
    }
  });
}, { rootMargin: "-30% 0px -69% 0px" });

menuLinks.forEach(function (link) {
  sectionObserver.observe(document.querySelector(link.getAttribute("href")));
});

/* Chat: edita aquí las respuestas */
const answers = {
  trabajo: "Implemento IA conversacional, agentes de voz, CRM y automatización comercial. Hoy soy Ingeniero de IA – Implementador en Growtek AI y trabajo en remoto desde Colombia.",
  proceso: "Empiezo por el diagnóstico del negocio. Luego configuro los canales, el agente y el CRM, hago pruebas y salgo a producción. Después mido con KPIs como contactabilidad, conversión y tiempos de respuesta.",
  herramientas: "Meta Business Suite y Meta for Developers para los canales, Twilio y Retell AI para la voz, y OpenAI para el agente de atención. También uso Python, SQL y JavaScript.",
  estudio: "La Especialización en Inteligencia Artificial en UNIMINUTO: Machine Learning, Deep Learning y procesamiento de lenguaje natural. Termino en junio de 2027.",
  contacto: 'Escríbeme a <a href="mailto:afibarra96@gmail.com">afibarra96@gmail.com</a> o búscame en <a href="https://www.linkedin.com/in/pipeibarra" target="_blank" rel="noopener">LinkedIn</a>.'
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
    addBubble(answers[button.dataset.answer], "bubble");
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
  pen.fillStyle = "#fcfaff";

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