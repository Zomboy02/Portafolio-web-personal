# Portafolio web personal

Portafolio de **Felipe Ibarra**, Ingeniero de Sistemas. Presenta mi experiencia en IA conversacional, agentes de voz, CRM y automatización comercial.

**Ver el sitio:** https://zomboy02.github.io/Portafolio-web-personal/

![Vista previa del portafolio](assets/img/preview.png)

## Características

- Portada interactiva: cada pregunta viaja por los hilos, pasa por el agente y sale como respuesta. Las respuestas están preparadas (no usa IA en vivo).
- Animación que reacciona al mouse y se puede pausar.
- Ilustraciones animadas para cada habilidad y capturas de los proyectos.
- Diagrama de una implementación: canales, agente de IA y CRM.
- Certificaciones con logo y enlace de verificación.
- Diseño adaptable a computador y celular.
- Navegación por teclado y soporte para movimiento reducido.

## Tecnologías

HTML5, CSS3 y JavaScript, sin librerías ni dependencias.

## Estructura

```
Portafolio-web-personal/
├── index.html
├── README.md
└── assets/
    ├── cv/
    │   ├── Andres-Felipe-Ibarra-CV.pdf
    │   └── Andres-Felipe-Ibarra-CV-EN.pdf
    ├── css/
    │   └── style.css
    ├── js/
    │   └── script.js
    └── img/
        ├── preview.png
        ├── icons/
        ├── projects/
        └── logos/
```

## Ver el proyecto en tu computador

1. Clona el repositorio:

   ```bash
   git clone https://github.com/Zomboy02/Portafolio-web-personal.git
   ```

2. Abre `index.html` en el navegador, o usa la extensión Live Server de VS Code.

## Créditos

- Basado en un laboratorio de IBM Skills Network, adaptado a mi perfil con apoyo de IA.
- Logos de tecnologías: [Devicon](https://devicon.dev/).
- Logos de IBM, AWS, Platzi, WhatsApp, LinkedIn y GitHub: [Simple Icons](https://simpleicons.org/).
- Logos de UNIMINUTO y SENA: [Wikimedia Commons](https://commons.wikimedia.org/).
- Tipografía: Archivo, de Google Fonts.

## Contacto

- LinkedIn: [linkedin.com/in/pipeibarra](https://www.linkedin.com/in/pipeibarra)
- Correo: afibarra96@gmail.com

## Idioma y tema

- **Idioma:** el texto en español está en `index.html` y su traducción va en el atributo `data-en` del mismo elemento. Al cambiar uno, cambia también el otro. Las respuestas de la portada están en `assets/js/script.js`, en `es` y `en`. Para compartir la página en inglés, agrega `?lang=en` a la dirección.
- **Temas:** los colores están al comienzo de `assets/css/style.css`. La página usa el tema claro u oscuro del dispositivo del visitante; si lo cambia con el botón del encabezado, se recuerda su elección.
- **Portada:** los hilos que pasan por el agente de IA se dibujan en `assets/js/script.js`, en `threadY` y `drawSignal`.
