const textos = [
  "Desarrollador Web 💻",
  "Marketing Digital 📈",
  "Roblox Luau 🎮",
  "Creatividad ✨",
];
let textoActual = 0,
  index = Array.from(textos[0]).length,
  isDeleting = true;
const velocidadEscribir = 100,
  velocidadBorrar = 50,
  pausaAntesBorrar = 2000,
  pausaAntesEscribir = 500;

function typeText() {
  const el = document.getElementById("typing-text");
  if (!el) return;
  const textoCompleto = textos[textoActual];

  if (isDeleting) {
    el.innerHTML = Array.from(textoCompleto).slice(0, index).join("");
    index--;

    if (index < 0) {
      isDeleting = false;
      textoActual = (textoActual + 1) % textos.length;
      setTimeout(typeText, pausaAntesEscribir);
    } else {
      setTimeout(typeText, velocidadBorrar);
    }
  } else {
    el.innerHTML = Array.from(textoCompleto).slice(0, index).join("");
    index++;

    if (index > Array.from(textoCompleto).length) {
      isDeleting = true;
      setTimeout(typeText, pausaAntesBorrar);
    } else {
      setTimeout(typeText, velocidadEscribir);
    }
  }
}

function crearParticula() {
  const container = document.getElementById("particles");
  if (!container) return;

  const p = document.createElement("div");
  p.classList.add("particle");
  p.style.left = Math.random() * 100 + "%";

  const size = Math.random() * 3 + 2;
  p.style.width = p.style.height = size + "px";

  const dur = Math.random() * 6 + 4;
  p.style.animationDuration = dur + "s";
  p.style.animationDelay = Math.random() * 3 + "s";

  container.appendChild(p);
  setTimeout(() => p.remove(), (dur + 3) * 1000);
}

setInterval(crearParticula, 400);

const revealObserver = new IntersectionObserver(
  (entries) => {
    entries.forEach((e) => {
      if (e.isIntersecting) e.target.classList.add("visible");
    });
  },
  { threshold: 0.15 },
);

document
  .querySelectorAll(".reveal, .fade-up")
  .forEach((el) => revealObserver.observe(el));

// El número real permanece en el documento para lectores de pantalla.
const stats = document.querySelector(".stats-rapidos");
const quiet = matchMedia("(prefers-reduced-motion: reduce)");
function girar(el, i) {
  const n = Number(el.textContent.trim());
  if (!Number.isInteger(n) || n < 0 || n > 9) return;
  const mask = document.createElement("span"),
    drum = document.createElement("span");
  mask.className = "ruleta";
  mask.setAttribute("aria-hidden", "true");
  drum.className = "tambor";
  for (let d = 0; d < 10; d++) {
    const digit = document.createElement("span");
    digit.textContent = d;
    digit.style.setProperty("--angulo", -36 * d + "deg");
    drum.append(digit);
  }
  mask.append(drum);
  el.append(mask);
  const delay = 180 + i * 145,
    duration = 1450 + i * 120;
  const rotation = drum.animate(
    [
      { transform: "rotateX(0deg)" },
      { transform: "rotateX(" + (360 + n * 36) + "deg)" },
    ],
    { duration, delay, easing: "cubic-bezier(.22,.43,.16,1)", fill: "both" },
  );
  el.animate(
    [
      { transform: "scale(.78)" },
      { transform: "scale(1)", offset: 0.32 },
      { transform: "scale(1)", offset: 0.8 },
      { transform: "scale(1.14)", offset: 0.92 },
      { transform: "scale(1)" },
    ],
    { duration: duration + 160, delay, fill: "backwards" },
  );
  rotation.onfinish = rotation.oncancel = () => mask.remove();
}
if (stats && Element.prototype.animate) {
  let listo = true;
  const detener = () => {
    stats
      .getAnimations({ subtree: true })
      .filter(
        (a) =>
          a instanceof Animation && a.effect?.target?.closest(".stat-numero"),
      )
      .forEach((a) => a.finish());
  };
  quiet.addEventListener("change", () => {
    if (quiet.matches) detener();
  });
  new IntersectionObserver(
    ([entry]) => {
      if (!entry.isIntersecting) {
        detener();
        listo = true;
        return;
      }
      if (!listo || entry.intersectionRatio < 0.55 || quiet.matches) return;
      listo = false;
      stats
        .querySelectorAll(".stat:not(.disponible) .stat-numero")
        .forEach(girar);
    },
    { threshold: [0, 0.55] },
  ).observe(stats);
}

window.onload = function () {
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
    setTimeout(typeText, 2200);
  document
    .querySelectorAll(".fade-up")
    .forEach((el) => setTimeout(() => el.classList.add("visible"), 100));
};

(() => {
  const q = (s) => document.querySelector(s),
    chat = q("#bot-chat"),
    field = q("#bot-input"),
    mic = q("#dictar"),
    state = q("#estado"),
    synth = window.speechSynthesis;
  let utter = null,
    playing = null,
    rec = null;
  function stop() {
    if (!playing) return;
    playing.innerHTML = speaker + "Escuchar";
    playing = null;
    utter = null;
    synth.cancel();
  }
  const speaker =
    '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M3 9h4l5-5v16l-5-5H3zM16 8q4 4 0 8m3-11q7 7 0 14"/></svg>';
  function add(text, own = false) {
    const m = document.createElement("div");
    m.className = "mensaje " + (own ? "user" : "bot");
    const who = document.createElement("strong");
    who.textContent = own ? "Tú" : "POP’S";
    const p = document.createElement("p");
    p.textContent = text;
    m.append(who, p);
    chat.append(m);
    if (!own && synth && window.SpeechSynthesisUtterance) {
      const btn = document.createElement("button");
      btn.className = "listen";
      btn.innerHTML = speaker + "Escuchar";
      m.append(btn);
      btn.onclick = () => {
        const cancel = btn === playing;
        stop();
        if (cancel) return;
        if (rec) {
          state.textContent = "Termina el dictado antes de escuchar.";
          return;
        }
        state.textContent = "";
        playing = btn;
        btn.innerHTML =
          '<svg viewBox="0 0 24 24"><rect x="5" y="5" width="14" height="14" fill="currentColor"/></svg>Detener';
        const u = (utter = new SpeechSynthesisUtterance(text));
        u.lang = "es-CO";
        const voice =
          synth.getVoices().find((v) => v.lang === "es-CO") ||
          synth.getVoices().find((v) => v.lang.startsWith("es"));
        if (voice) u.voice = voice;
        u.onend = () => {
          if (utter === u) stop();
        };
        u.onerror = () => {
          if (utter === u) {
            stop();
            state.textContent = "No hay voz disponible en este navegador.";
          }
        };
        synth.speak(u);
      };
    }
    chat.scrollTop = chat.scrollHeight;
    return m;
  }
  add(
    "¡Hola! Soy POP’S. Puedes escribirme o probar una pregunta de abajo. Si quieres oír mi respuesta, pulsa Escuchar.",
  );
  const SR = window.SpeechRecognition || window.webkitSpeechRecognition;
  mic.hidden = !SR;
  function done() {
    rec = null;
    mic.querySelector("span").textContent = "Dictar";
    mic.classList.remove("active");
    q("#bot-send").disabled = false;
  }
  mic.onclick = () => {
    if (rec) {
      rec.stop();
      return;
    }
    stop();
    const r = (rec = new SR());
    r.lang = "es-CO";
    let result = false;
    state.textContent = "Escuchando…";
    mic.querySelector("span").textContent = "Terminar";
    mic.classList.add("active");
    q("#bot-send").disabled = true;
    r.onresult = (e) => {
      result = true;
      field.value = (field.value + " " + e.results[0][0].transcript)
        .trim()
        .slice(0, 420);
      state.textContent = "Revisa el texto y pulsa Enviar.";
      field.focus();
    };
    r.onerror = () => {
      result = true;
      state.textContent = "No se pudo dictar. Puedes escribir tu mensaje.";
    };
    r.onend = () => {
      if (!result) state.textContent = "No se detectó voz.";
      done();
    };
    try {
      r.start();
    } catch {
      done();
      state.textContent = "Dictado no disponible.";
    }
  };
  let pending = false;
  async function send(text) {
    if (rec || pending || !text) return false;
    pending = true;
    stop();
    state.textContent = "";
    add(text, true);
    const waiting = add("Escribiendo…");
    waiting.querySelector("button")?.remove();
    const buttons = document.querySelectorAll(
      "#bot-send,.bot-sugerencias button,#dictar",
    );
    buttons.forEach((b) => (b.disabled = true));
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 30000);
    try {
      const res = await fetch("/.netlify/functions/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ message: text }),
        signal: controller.signal,
      });
      const data = await res.json();
      if (
        !res.ok ||
        typeof data.reply !== "string" ||
        !data.reply.trim() ||
        /^Error al conectar con la IA/.test(data.reply)
      )
        throw new Error();
      waiting.remove();
      add(data.reply);
    } catch {
      waiting.remove();
      add("No pude conectarme. Inténtalo de nuevo en un momento.");
      if (!field.value) field.value = text;
    } finally {
      clearTimeout(timeout);
      pending = false;
      buttons.forEach((b) => (b.disabled = false));
    }
  }
  q(".bot-input-area").onsubmit = (e) => {
    e.preventDefault();
    if (pending || rec || !field.value.trim()) return;
    const text = field.value.trim();
    field.value = "";
    send(text);
  };
  document
    .querySelectorAll(".bot-sugerencias button")
    .forEach((b) => (b.onclick = () => send(b.textContent)));
  new IntersectionObserver((entries) => {
    if (!entries[0].isIntersecting) {
      stop();
      rec?.abort();
    }
  }).observe(chat);
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      stop();
      rec?.abort();
    }
  });
  const descriptions = [
    "Tienda de jeans y chaquetas con catálogo de prendas y bolsa de compra.",
    "Página de servicios tecnológicos con animaciones de entrada en GSAP.",
    "Un espacio para reunirse en Roblox con interacciones programadas en Luau.",
    "Bot que responde preguntas sobre nuevos listados en una comunidad de Telegram.",
    "Panel de análisis de tokens de Solana con filtros, indicadores de riesgo y alertas.",
    "Catálogo con buscador y carrito que conserva los productos y envía el pedido a WhatsApp.",
  ];
  document
    .querySelectorAll(".proyecto-card:not(.destacado)")
    .forEach((card, i) => {
      card.querySelector("p").textContent = descriptions[i];
      card.querySelector("img").alt = card.querySelector("h3").textContent;
      card.querySelector("a").textContent =
        (i === 2
          ? "Ver en Roblox"
          : i === 3
            ? "Ver en Telegram"
            : "Ver proyecto") + " ↗";
      card.querySelector("a").rel = "noopener noreferrer";
    });
})();
(() => {
  const area = document.querySelector("#sculpt"),
    reduce = matchMedia("(prefers-reduced-motion: reduce)");
  let visible = true,
    change,
    idx = 0;
  const menu = [...document.querySelectorAll("nav ul a")];
  function mark() {
    let link = menu
      .filter(
        (a) =>
          document.querySelector(a.hash).getBoundingClientRect().top <
          innerHeight * 0.45,
      )
      .pop();
    if (scrollY + innerHeight >= document.body.scrollHeight - 5)
      link = menu.at(-1);
    menu.forEach((a) => a.classList.toggle("current", a === link));
  }
  mark();
  addEventListener("scroll", mark, { passive: true });
  new IntersectionObserver((e) => (visible = e[0].isIntersecting)).observe(
    area,
  );
  function scene() {
    const T = THREE,
      renderer = new T.WebGLRenderer({
        antialias: true,
        alpha: true,
        preserveDrawingBuffer: true,
      });
    area.append(renderer.domElement);
    const scene = new T.Scene(),
      cam = new T.PerspectiveCamera(32, 1, 0.1, 40);
    cam.position.z = 10.8;
    const geo = [
      [2, 3, 0.48],
      [3, 5, 0.31],
      [2, 5, 0.37],
    ].map(([p, q, t]) => new T.TorusKnotGeometry(1.28, t, 560, 80, p, q));
    const mat = new T.ShaderMaterial({
      uniforms: {
        shine: { value: 0 },
        tint: { value: new T.Vector3(0.035, 1, 0.49) },
      },
      vertexShader: `
varying vec3 vN,vP;
varying vec2 coord;
void main(){
 vec4 pos=modelViewMatrix*vec4(position,1.);
 vN=normalize(normalMatrix*normal);
 vP=pos.xyz;
 coord=uv;
 gl_Position=projectionMatrix*pos;
}`,
      fragmentShader: `
varying vec3 vN,vP;
varying vec2 coord;
uniform float shine;
uniform vec3 tint;
float strip(float x,float c,float w){return exp(-pow(abs(x-c)/w,2.));}
void main(){
vec3 n=normalize(vN),v=normalize(-vP);
vec3 r=reflect(-v,n);
float a=r.y*.74+r.x*.4+sin(r.z*3.+r.x+shine)*.31;
float b=r.x*.6-r.y*.38+r.z*.33;
float edge=pow(1.-max(0.,dot(n,v)),2.2);
float wave=coord.x*175.929+coord.y*6.283;
float grain=sin(coord.x*1382.30+sin(wave)*.4);
a+=grain*.009+.019*sin(wave);
vec3 col=vec3(.035,.05,.066)+vec3(.35,.40,.49)*strip(a,.12,.37);
col+=vec3(.62,.62,.64)*strip(a,.31,.12);
col+=vec3(.7,.8,.88)*strip(a,-.61,.043);
col+=vec3(.25,.29,.35)*strip(a,-.68,.11);
col+=vec3(.85,.89,.98)*strip(a,.49,.024);
col+=tint*(strip(a,-.29,.14)*.81+strip(b,.54,.19)*.45);
col+=tint*.62*strip(a,-.16,.022);
col+=vec3(.71,.71,.8)*strip(b,-.49,.036);
col+=vec3(.23,.22,.35)*strip(b,-.60,.2);
col*=.98+.065*grain;
col*=smoothstep(-13.7,-9.,vP.z)*.78+.22;
col=pow(col,vec3(1.18));col+=edge*(.35+.52*tint);
float dust=fract(sin(dot(gl_FragCoord.xy,vec2(14.41,32.7)))*43758.5);
gl_FragColor=vec4(col+.032*(dust-.5),1.);
}`,
    });
    const knot = new T.Mesh(geo[0], mat);
    scene.add(knot);
    function size() {
      let w = Math.min(
        1500,
        Math.round(area.clientWidth * Math.min(devicePixelRatio, 1.7)),
      );
      renderer.setSize(w, w, false);
    }
    size();
    addEventListener("resize", size);
    let dx = 0,
      dy = 0,
      tx = 0,
      ty = 0,
      drag = false,
      angle = 0,
      spin = 0;
    area.onpointerdown = (e) => {
      drag = true;
      area.setPointerCapture(e.pointerId);
    };
    area.onpointerup = area.onpointercancel = () => (drag = false);
    area.onpointermove = (e) => {
      if (drag) {
        tx += e.movementX * 0.012;
        ty += e.movementY * 0.012;
      }
    };
    window.addEventListener("pointermove", (e) => {
      if (!drag) {
        dx = e.clientX / innerWidth - 0.5;
        dy = e.clientY / innerHeight - 0.5;
      }
    });
    let last = 0,
      x = 0,
      y = 0;
    change = () => {
      knot.geometry = geo[idx];
      mat.uniforms.tint.value.set(
        ...[
          [0.18, 1, 0.73],
          [0.56, 0.47, 1],
          [1, 0.44, 0.15],
        ][idx],
      );
      spin = reduce.matches ? 0 : 1.8;
      if (!reduce.matches)
        area.animate(
          [
            { opacity: 0.35, scale: 0.72 },
            { opacity: 1, scale: 1 },
          ],
          { duration: 710, easing: "cubic-bezier(.2,.8,.3,1)" },
        );
      draw();
    };
    function draw() {
      knot.rotation.set(
        0.28 + Math.sin(angle) * 0.25 + x,
        -0.26 + y + Math.sin(angle * 0.74) * 0.44,
        angle * 0.48 + 0.15 + spin,
      );
      mat.uniforms.shine.value = angle * 0.62;
      renderer.render(scene, cam);
    }
    function loop(now) {
      requestAnimationFrame(loop);
      if (!visible || now - last < 30) return;
      let dt = Math.min(55, now - last);
      last = now;
      if (reduce.matches) {
        if (x !== ty || y !== tx) {
          x = ty;
          y = tx;
          draw();
        }
        return;
      }
      angle += dt * 0.00024;
      spin *= 0.87;
      x += (ty + 0.55 * dy - x) * 0.095;
      y += (tx + 0.65 * dx - y) * 0.095;
      draw();
    }
    draw();
    requestAnimationFrame(loop);
  }

  try {
    scene();
  } catch (e) {
    area.querySelector("canvas")?.remove();
    document.querySelector("#still").hidden = false;
  }
})();
