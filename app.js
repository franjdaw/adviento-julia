(function () {
  "use strict";

  const $ = (s) => document.querySelector(s);
  const $$ = (s) => document.querySelectorAll(s);
  const params = new URLSearchParams(location.search);
  const TEST = params.has("test");
  const CLAVE = "adviento-" + CONFIG.para.toLowerCase() + "-" + CONFIG.anio;
  const ICONOS = { foto: "📷", video: "🎬", cancion: "🎵", vale: "🎟️", frase: "💌", carta: "✉️", promesa: "🤝", razones: "💞" };
  if (TEST) document.body.classList.add("modo-test");

  const porDia = {};
  DIAS.forEach((d) => (porDia[d.dia] = d));

  /* ---------- Progreso guardado ---------- */
  let respaldo = null;
  function cargar() {
    try {
      const raw = localStorage.getItem(CLAVE);
      if (raw) return JSON.parse(raw);
    } catch (e) {}
    return respaldo || { abiertos: [], megaVisto: false };
  }
  let estado = cargar();
  if (!Array.isArray(estado.abiertos)) estado.abiertos = [];
  if (!Array.isArray(estado.canjeados)) estado.canjeados = [];

  function guardar() {
    respaldo = estado;
    try { localStorage.setItem(CLAVE, JSON.stringify(estado)); } catch (e) {}
  }
  const estaAbierto = (d) => estado.abiertos.includes(d);
  function marcarAbierto(d) {
    if (!estaAbierto(d)) estado.abiertos.push(d);
  }

  /* ---------- Fecha (hora de España) ---------- */
  function hoyMadrid() {
    const f = TEST && params.get("fecha");
    if (f) {
      const [y, m, d] = f.split("-").map(Number);
      return { y, m, d };
    }
    const partes = new Intl.DateTimeFormat("en-CA", {
      timeZone: "Europe/Madrid", year: "numeric", month: "2-digit", day: "2-digit"
    }).formatToParts(new Date());
    const get = (t) => Number(partes.find((p) => p.type === t).value);
    return { y: get("year"), m: get("month"), d: get("day") };
  }

  // Último día que se puede abrir (0 = ninguno, 25 = todos)
  function hastaDia() {
    if (TEST && !params.get("fecha")) return 25;
    const t = hoyMadrid();
    const hoy = t.y * 10000 + t.m * 100 + t.d;
    const inicio = CONFIG.anio * 10000 + 1201;
    const fin = CONFIG.anio * 10000 + 1231;
    if (hoy < inicio) return 0;
    if (hoy > fin) return 25;
    return Math.min(t.d, 25);
  }

  /* ---------- Utilidades ---------- */
  function esc(t) {
    return String(t ?? "").replace(/[&<>"']/g, (c) =>
      ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }
  const sinRellenar = (v) => !v || /PEGA_AQUI/i.test(v);

  function mostrar(id) {
    $$(".pantalla").forEach((p) => p.classList.remove("activa"));
    $("#" + id).classList.add("activa");
    document.body.dataset.pantalla = id;
    window.scrollTo(0, 0);
  }

  let toastTimer;
  function toast(msg) {
    const t = $("#toast");
    t.textContent = msg;
    t.classList.add("visible");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => t.classList.remove("visible"), 3200);
  }

  // Orden desordenado pero siempre el mismo
  function ordenMezclado(n) {
    const arr = Array.from({ length: n }, (_, i) => i + 1);
    let s = 25092025;
    const rnd = () => (s = (s * 16807) % 2147483647) / 2147483647;
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(rnd() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr;
  }

  /* ---------- Contenido de una casilla ---------- */
  function hueco(icono, texto) {
    return `<div class="hueco">${icono}<span>${esc(texto)}</span></div>`;
  }

  function contenidoHTML(item) {
    if (!item) return `<p class="texto">Aquí irá una sorpresa 🧡</p>`;
    let html = `<p class="dia-etiqueta">Día ${item.dia}${item.dia === 25 ? " · Navidad" : ""}</p>`;
    if (item.titulo && item.tipo !== "vale") html += `<h3>${esc(item.titulo)}</h3>`;

    switch (item.tipo) {
      case "foto":
        html += `<div class="media"><img src="${esc(item.archivo)}" alt="${esc(item.titulo || "")}" loading="lazy"
          onerror="this.parentNode.classList.add('vacia');this.remove();">
          ${hueco("📷", "Pon aquí tu foto: " + (item.archivo || ""))}</div>`;
        break;

      case "video":
        if (item.youtube !== undefined) {
          html += sinRellenar(item.youtube)
            ? `<div class="media vacia">${hueco("🎬", "Pega el ID del vídeo de YouTube en data.js")}</div>`
            : `<div class="embed"><iframe src="https://www.youtube-nocookie.com/embed/${esc(item.youtube)}?rel=0&playsinline=1"
                 allow="autoplay; encrypted-media; picture-in-picture" allowfullscreen title="Vídeo"></iframe></div>`;
        } else {
          html += `<div class="media"><video src="${esc(item.archivo)}" controls playsinline preload="metadata"
            onerror="this.parentNode.classList.add('vacia');this.remove();"></video>
            ${hueco("🎬", "Pon aquí tu vídeo: " + (item.archivo || ""))}</div>`;
        }
        break;

      case "cancion":
        if (sinRellenar(item.spotify)) {
          html += `<div class="media vacia">${hueco("🎵", "Pega el enlace de Spotify en data.js")}</div>`;
        } else {
          let url = item.spotify.split("?")[0];
          url = url.includes("open.spotify.com")
            ? url.replace(/open\.spotify\.com\/(intl-[a-z]+\/)?/, "open.spotify.com/embed/")
            : "https://open.spotify.com/embed/" + url;
          html += `<div class="spotify"><iframe src="${esc(url)}" allow="autoplay; clipboard-write; encrypted-media; fullscreen; picture-in-picture" loading="lazy" title="Canción"></iframe></div>`;
        }
        break;

      case "vale": {
        const hecho = estado.canjeados.includes(item.dia);
        html += `<div class="vale">
          <span class="vale-tag">Vale por</span>
          <strong>${esc(item.titulo)}</strong>
          <p>${esc(item.texto)}</p>
          <button class="btn-canjear ${hecho ? "hecho" : ""}" data-vale="${item.dia}">${hecho ? "Canjeado ✓ (puedes volver a avisarme)" : "Canjear 🧡"}</button>
          <span class="vale-firma">Canjeable cuando quieras · ${esc(CONFIG.de)}</span>
        </div>`;
        return html;
      }

      case "promesa":
        return html + promesaHTML(item, false);

      case "razones":
        html += `<p class="texto">${esc(item.texto)}</p>
          <div class="razones" data-dia="${item.dia}" data-i="-1">
            <p class="razon">🧡</p>
            <button class="btn-razon btn-dorado">Dime una razón</button>
          </div>`;
        return html;

      case "carta":
        html += `<p class="texto carta maquina">${esc(item.texto)}</p><p class="firma">— ${esc(CONFIG.de)}</p>
          <p class="pista-carta">Toca la carta para verla entera</p>`;
        return html;
    }

    if (item.texto) html += `<p class="texto">${esc(item.texto)}</p>`;
    if (item.invitacion) html += invitacionHTML(item.invitacion);
    return html;
  }

  function invitacionHTML(inv) {
    const destino = encodeURIComponent(inv.mapa);
    const wa = `https://wa.me/${CONFIG.whatsapp || ""}?text=${encodeURIComponent(inv.respuesta)}`;
    return `<div class="invitacion">
      <button type="button" class="inv-sobre">
        <span class="inv-sobre-papel"><span class="inv-sobre-solapa"></span><span class="inv-sobre-sello">🧡</span></span>
        <span class="inv-sobre-texto">Hay algo más para ti… tócalo</span>
      </button>
      <div class="inv-carta" data-inicio="${esc(inv.inicio)}" hidden>
        <div class="inv-cielo" aria-hidden="true">${cieloHTML()}</div>
        <div class="inv-polaroids">${(inv.fotos || []).map((f) => `<img src="${esc(f)}" alt="" onerror="this.remove()">`).join("")}</div>
        <span class="inv-corazon">🧡</span>
        <span class="vale-tag">Tienes una invitación</span>
        <em class="inv-titulo">¿Quedas conmigo, mi amor?</em>
        <strong>${esc(inv.cuando)}</strong>
        <p>${esc(inv.direccion)}</p>
        <div class="inv-cuenta" aria-label="Cuenta atrás"></div>
        <iframe title="Mapa" src="https://www.google.com/maps?q=${destino}&output=embed"></iframe>
        <p class="inv-espera">Allí te espero ✨</p>
        <a class="btn-dorado" href="${wa}" target="_blank" rel="noopener">Confirmar por WhatsApp 🧡</a>
        <a class="como-llegar" href="https://www.google.com/maps/dir/?api=1&destination=${destino}" target="_blank" rel="noopener">Cómo llegar</a>
      </div>
    </div>`;
  }

  function cieloHTML() {
    const R = Math.random;
    let html = "";
    for (let i = 0; i < 45; i++)
      html += `<i class="inv-estrella" style="left:${R() * 100}%;top:${R() * 100}%;animation-delay:${R() * 3}s"></i>`;
    for (let i = 0; i < 12; i++)
      html += `<i class="inv-sube" style="left:${R() * 92}%;font-size:${10 + R() * 16}px;animation-duration:${7 + R() * 7}s;animation-delay:${-R() * 12}s">🧡</i>`;
    return html + `<i class="inv-fugaz"></i>`;
  }

  function cuentaAtras(carta) {
    const caja = carta.querySelector(".inv-cuenta");
    const fin = new Date(carta.dataset.inicio).getTime();
    (function paso() {
      if (!carta.isConnected) return;
      let s = Math.floor((fin - Date.now()) / 1000);
      if (s <= 0) { caja.innerHTML = `<p>Es la hora. Te estoy esperando 🧡</p>`; return; }
      const partes = [[Math.floor(s / 86400), "días"], [Math.floor(s / 3600) % 24, "horas"],
        [Math.floor(s / 60) % 60, "min"], [s % 60, "seg"]];
      caja.innerHTML = partes.map(([n, t]) => `<span><b>${n}</b>${t}</span>`).join("");
      setTimeout(paso, 1000);
    })();
  }

  function petalos(n) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const cont = $("#confeti");
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      const dur = 4 + Math.random() * 3, espera = Math.random() * 3;
      s.className = "cae petalo";
      s.style.left = Math.random() * 100 + "vw";
      s.style.setProperty("--dx", Math.random() * 240 - 120 + "px");
      s.style.setProperty("--rot", Math.random() * 900 - 450 + "deg");
      s.style.width = s.style.height = 10 + Math.random() * 12 + "px";
      s.style.animationDuration = dur + "s";
      s.style.animationDelay = espera + "s";
      cont.appendChild(s);
      setTimeout(() => s.remove(), (dur + espera) * 1000);
    }
  }

  function abrirSobre(sobre) {
    if (sobre.classList.contains("abierto")) return;
    sobre.classList.add("abierto");
    explosionEn(sobre, 28, 150);
    setTimeout(() => {
      if (!sobre.isConnected) return;
      const carta = sobre.nextElementSibling;
      sobre.hidden = true;
      carta.hidden = false;
      cuentaAtras(carta);
      carta.scrollIntoView({ behavior: "smooth", block: "start" });
      petalos(70);
      fuegos(5);
    }, 900);
  }

  function promesaHTML(item, conTitulo) {
    return `<div class="promesa">
      <span class="sello">${esc(CONFIG.de.charAt(0))}</span>
      <span class="vale-tag">Me comprometo</span>
      ${conTitulo ? `<strong>${esc(item.titulo)}</strong>` : ""}
      <p>${esc(item.texto)}</p>
      <span class="vale-firma">— ${esc(CONFIG.de)}</span>
    </div>`;
  }

  /* ---------- Interacciones dentro de las tarjetas ---------- */
  document.addEventListener("click", (e) => {
    const sobre = e.target.closest(".inv-sobre");
    if (sobre) { abrirSobre(sobre); return; }
    const confirmar = e.target.closest(".inv-carta .btn-dorado");
    if (confirmar) { // sin return ni preventDefault: el enlace abre WhatsApp
      explosionEn(confirmar, 30, 160);
      petalos(50);
      fuegos(4);
    }
    const canjear = e.target.closest(".btn-canjear");
    if (canjear) {
      const d = Number(canjear.dataset.vale);
      const item = porDia[d];
      if (!estado.canjeados.includes(d)) { estado.canjeados.push(d); guardar(); }
      canjear.classList.add("hecho");
      canjear.textContent = "Canjeado ✓ (puedes volver a avisarme)";
      explosionEn(canjear, 18, 100);
      const msg = `${CONFIG.de}, quiero canjear mi vale: «${item.titulo}» 🧡`;
      window.open(`https://wa.me/${CONFIG.whatsapp || ""}?text=${encodeURIComponent(msg)}`, "_blank");
      return;
    }
    const razon = e.target.closest(".btn-razon");
    if (razon) {
      const caja = razon.closest(".razones");
      const lista = porDia[Number(caja.dataset.dia)].razones || [];
      const i = (Number(caja.dataset.i) + 1) % lista.length;
      caja.dataset.i = i;
      const p = caja.querySelector(".razon");
      p.classList.remove("aparece"); void p.offsetWidth; p.classList.add("aparece");
      p.textContent = lista[i];
      explosionEn(p, 12, 90);
      razon.textContent = i === lista.length - 1 ? "Volver a empezar 🧡" : "Otra razón 🧡";
      return;
    }
    const carta = e.target.closest(".maquina");
    if (carta) terminarMaquina();
  });

  // Efecto máquina de escribir para la carta
  let maquina = null;
  function iniciarMaquina(cont) {
    terminarMaquina(true);
    const el = cont.querySelector(".maquina");
    if (!el) return;
    const texto = el.textContent;
    el.textContent = "";
    el.classList.add("escribiendo");
    let i = 0;
    maquina = { el, texto, timer: setInterval(() => {
      i += 2;
      el.textContent = texto.slice(0, i);
      if (i >= texto.length) terminarMaquina();
    }, 28) };
  }
  function terminarMaquina(silencio) {
    if (!maquina) return;
    clearInterval(maquina.timer);
    maquina.el.textContent = maquina.texto;
    maquina.el.classList.remove("escribiendo");
    const pista = maquina.el.parentNode && maquina.el.parentNode.querySelector(".pista-carta");
    if (pista) pista.remove();
    maquina = null;
    if (!silencio) { confeti(25); explosion(innerWidth / 2, innerHeight / 2, 20, 140); }
  }

  function abrirPromesas() {
    const lista = DIAS.filter((d) => d.tipo === "promesa" && estaAbierto(d.dia));
    $("#modal-contenido").innerHTML = `<p class="dia-etiqueta">Lo que estoy cambiando por ti</p><h3>Mis promesas</h3>
      <p class="texto">Guárdalas. Y si algún día ves que no las cumplo, enséñamelas.</p>
      <div class="lista-promesas">${lista.map((d) => `<h4>${esc(d.titulo)}</h4>` + promesaHTML(d, false)).join("")}</div>`;
    $("#modal").hidden = false;
    document.body.style.overflow = "hidden";
  }

  /* ---------- Calendario ---------- */
  function mensajeBloqueado(d) {
    const hasta = hastaDia();
    if (hasta === 0) return "Esto empieza en diciembre. Un poquito de paciencia 🧡";
    const faltan = d - hasta;
    if (faltan === 1) return "Este se abre mañana. Mientras, sigo aquí 🧡";
    const frases = [
      `Este aún no… faltan ${faltan} días. Pero sigo aquí cada uno de ellos 🧡`,
      `Paciencia, ${CONFIG.para}. Este llega dentro de ${faltan} días ✨`,
      `Todavía no toca. Faltan ${faltan} días, y aquí estaré 🧡`
    ];
    return frases[d % frases.length];
  }

  function renderProgreso() {
    const n = estado.abiertos.filter((d) => d <= 24).length;
    $("#progreso-relleno").style.width = (n / 24) * 100 + "%";
    $("#progreso-texto").textContent = `${n}/24 regalos abiertos`;
    const p = DIAS.filter((d) => d.tipo === "promesa" && estaAbierto(d.dia)).length;
    const b = $("#btn-promesas");
    b.hidden = p === 0;
    b.textContent = `🤝 Mis promesas (${p})`;
  }

  function renderCuadricula() {
    const cont = $("#cuadricula");
    cont.innerHTML = "";
    const hasta = hastaDia();
    const orden = ordenMezclado(24);
    if (hasta >= 25 && porDia[25]) orden.push(25);

    orden.forEach((d) => {
      const b = document.createElement("button");
      b.className = "casilla";
      if (d === 24) b.classList.add("especial");
      if (d === 25) b.classList.add("extra");

      if (estaAbierto(d)) {
        b.classList.add("abierta");
        b.innerHTML = `<span class="num">${d}</span><span class="icono">${ICONOS[porDia[d]?.tipo] || "🧡"}</span>`;
      } else if (d <= hasta) {
        b.classList.add("nueva");
        b.innerHTML = `<span class="lazo-mini"></span><span class="num">${d}</span>`;
      } else {
        b.classList.add("bloqueada");
        b.innerHTML = `<span class="num">${d}</span><span class="candado">🔒</span>`;
      }
      b.setAttribute("aria-label", "Día " + d);
      b.addEventListener("click", () => pulsarCasilla(d, b));
      cont.appendChild(b);
    });
    renderProgreso();
  }

  function pulsarCasilla(d, el) {
    if (d > hastaDia()) {
      toast(mensajeBloqueado(d));
      el.classList.remove("temblar");
      void el.offsetWidth;
      el.classList.add("temblar");
      return;
    }
    if (!estaAbierto(d)) {
      marcarAbierto(d);
      guardar();
      el.classList.add("abriendo");
      explosionEn(el, 22, 110);
      confeti(d >= 24 ? 90 : 35);
      if (d >= 24) fuegos(7);
      setTimeout(() => { abrirModal(d); renderCuadricula(); }, 650);
    } else {
      abrirModal(d);
    }
  }

  function mostrarCalendario() {
    renderCuadricula();
    mostrar("calendario");
  }

  /* ---------- Modal ---------- */
  function abrirModal(d) {
    $("#modal-contenido").innerHTML = contenidoHTML(porDia[d]);
    $("#modal").hidden = false;
    $(".modal-tarjeta").scrollTop = 0;
    document.body.style.overflow = "hidden";
    iniciarMaquina($("#modal-contenido"));
  }
  function cerrarModal() {
    terminarMaquina(true);
    $("#modal").hidden = true;
    $("#modal-contenido").innerHTML = ""; // para que paren vídeos y canciones
    document.body.style.overflow = "";
  }
  $$("[data-cerrar]").forEach((el) => el.addEventListener("click", cerrarModal));
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") cerrarModal(); });

  /* ---------- Mega regalo ---------- */
  function iniciar() {
    const hasta = Math.min(hastaDia(), 24);
    const pendientes = [];
    for (let d = 1; d <= hasta; d++) if (!estaAbierto(d)) pendientes.push(d);

    if (!estado.megaVisto && pendientes.length >= 2) {
      mostrarMega(pendientes);
    } else {
      if (!estado.megaVisto && hasta > 0) { estado.megaVisto = true; guardar(); }
      mostrarCalendario();
    }
  }

  function mostrarMega(pendientes) {
    $("#mega-texto").textContent = `Llego un poco tarde… así que te debo ${pendientes.length} días de golpe 🎁`;
    const caja = $("#caja-regalo");
    caja.classList.remove("abierta");
    caja.onclick = () => {
      if (caja.classList.contains("abierta")) return;
      caja.classList.add("abierta");
      explosionEn(caja, 34, 170);
      confeti(120);
      fuegos(4);
      setTimeout(() => iniciarStories(pendientes), 1200);
    };
    mostrar("mega");
  }

  const st = { lista: [], i: 0 };
  function iniciarStories(lista) {
    st.lista = lista;
    st.i = 0;
    $("#stories-barras").innerHTML = lista.map(() => "<span></span>").join("");
    mostrar("stories");
    pintarStory();
  }
  function pintarStory() {
    const d = st.lista[st.i];
    terminarMaquina(true);
    $("#stories-contenido").innerHTML = `<div class="story-tarjeta tarjeta">${contenidoHTML(porDia[d])}</div>`;
    $("#stories-contenido").scrollTop = 0;
    iniciarMaquina($("#stories-contenido"));
    $$("#stories-barras span").forEach((b, i) => b.classList.toggle("vista", i <= st.i));
    $("#story-num").textContent = `${st.i + 1} / ${st.lista.length}`;
    $("#story-prev").style.visibility = st.i === 0 ? "hidden" : "visible";
    $("#story-next").textContent = st.i === st.lista.length - 1 ? "✓" : "›";
  }
  function siguienteStory() {
    if (st.i < st.lista.length - 1) { st.i++; pintarStory(); explosionEn($("#story-next"), 10, 70); }
    else terminarMega();
  }
  function anteriorStory() {
    if (st.i > 0) { st.i--; pintarStory(); }
  }
  function terminarMega() {
    st.lista.forEach(marcarAbierto);
    estado.megaVisto = true;
    guardar();
    $("#stories-contenido").innerHTML = "";
    mostrarCalendario();
    confeti(60);
    fuegos(3);
    toast("Ya están todos en tu calendario. Desde mañana, uno cada día 🧡");
  }
  $("#story-next").addEventListener("click", siguienteStory);
  $("#story-prev").addEventListener("click", anteriorStory);
  $("#stories-saltar").addEventListener("click", terminarMega);
  document.addEventListener("keydown", (e) => {
    if (!$("#stories").classList.contains("activa")) return;
    if (e.key === "ArrowRight") siguienteStory();
    if (e.key === "ArrowLeft") anteriorStory();
  });
  // Deslizar con el dedo
  let toqueX = null;
  const zona = $("#stories-contenido");
  zona.addEventListener("touchstart", (e) => { toqueX = e.touches[0].clientX; }, { passive: true });
  zona.addEventListener("touchend", (e) => {
    if (toqueX === null) return;
    const dx = e.changedTouches[0].clientX - toqueX;
    if (dx < -50) siguienteStory();
    if (dx > 50) anteriorStory();
    toqueX = null;
  });

  /* ---------- Contador de tiempo juntos ---------- */
  function tiempoJuntos() {
    const [y, m, d] = CONFIG.inicio.split("-").map(Number);
    const inicio = new Date(y, m - 1, d);
    const ahora = new Date();
    if (ahora < inicio) return null;
    let meses = (ahora.getFullYear() - y) * 12 + (ahora.getMonth() - (m - 1));
    let ancla = new Date(y, m - 1 + meses, d);
    if (ancla > ahora) { meses--; ancla = new Date(y, m - 1 + meses, d); }
    let resto = Math.floor((ahora - ancla) / 1000);
    const dias = Math.floor(resto / 86400); resto %= 86400;
    const horas = Math.floor(resto / 3600); resto %= 3600;
    const min = Math.floor(resto / 60);
    const seg = resto % 60;
    const hoy0 = new Date(ahora.getFullYear(), ahora.getMonth(), ahora.getDate());
    const total = Math.round((hoy0 - inicio) / 86400000);
    return { anios: Math.floor(meses / 12), meses: meses % 12, dias, horas, min, seg, total };
  }
  const pl = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  function fraseFecha(t) {
    const partes = [];
    if (t.anios) partes.push(pl(t.anios, "año", "años"));
    if (t.meses) partes.push(pl(t.meses, "mes", "meses"));
    partes.push(pl(t.dias, "día", "días"));
    return partes.length > 1 ? partes.slice(0, -1).join(", ") + " y " + partes[partes.length - 1] : partes[0];
  }
  function tick() {
    const t = tiempoJuntos();
    if (!t) return;
    $("#contador").textContent = `${t.total} días juntos · ${fraseFecha(t)}, ${t.horas} h, ${t.min} min y ${t.seg} s 🧡`;
    $("#juntos-corto").textContent = `${fraseFecha(t)} contigo · ${t.total} días`;
  }
  tick();
  setInterval(tick, 1000);

  /* ---------- Fondo: nieve, corazones que suben y luces desenfocadas ---------- */
  const reducir = matchMedia("(prefers-reduced-motion: reduce)").matches;
  function fondo() {
    const c = $("#nieve");
    const ctx = c.getContext("2d");
    let W, H, dpr;
    function tam() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      W = c.width = innerWidth * dpr;
      H = c.height = innerHeight * dpr;
      c.style.width = innerWidth + "px";
      c.style.height = innerHeight + "px";
    }
    tam();
    addEventListener("resize", tam);
    const R = Math.random;

    const copo = (ini) => ({ x: R() * W, y: ini ? R() * H : -10, r: (R() * 2 + 0.7) * dpr,
      v: (R() * 0.5 + 0.25) * dpr, o: R() * 6.28, a: R() * 0.45 + 0.3 });
    const corazon = (ini) => ({ x: R() * W, y: ini ? R() * H : H + 20, s: (R() * 9 + 7) * dpr,
      v: (R() * 0.35 + 0.2) * dpr, o: R() * 6.28, a: R() * 0.25 + 0.12, rosa: R() < 0.7 });
    const luz = () => ({ x: R() * W, y: R() * H, r: (R() * 50 + 30) * dpr,
      vx: (R() - 0.5) * 0.15 * dpr, vy: (R() - 0.5) * 0.15 * dpr, f: R() * 6.28, dorada: R() < 0.6 });

    const nC = reducir ? 15 : Math.min(70, Math.floor(innerWidth / 9));
    const copos = Array.from({ length: nC }, () => copo(true));
    const corazones = Array.from({ length: reducir ? 4 : 14 }, () => corazon(true));
    const luces = Array.from({ length: reducir ? 4 : 9 }, luz);

    function dibujarCorazon(x, y, s) {
      ctx.beginPath();
      ctx.moveTo(x, y + s * 0.3);
      ctx.bezierCurveTo(x, y, x - s * 0.5, y, x - s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x - s * 0.5, y + s * 0.6, x, y + s * 0.8, x, y + s);
      ctx.bezierCurveTo(x, y + s * 0.8, x + s * 0.5, y + s * 0.6, x + s * 0.5, y + s * 0.3);
      ctx.bezierCurveTo(x + s * 0.5, y, x, y, x, y + s * 0.3);
      ctx.fill();
    }

    (function paso() {
      ctx.clearRect(0, 0, W, H);
      for (const l of luces) {
        l.x += l.vx; l.y += l.vy; l.f += 0.008;
        if (l.x < -l.r) l.x = W + l.r; if (l.x > W + l.r) l.x = -l.r;
        if (l.y < -l.r) l.y = H + l.r; if (l.y > H + l.r) l.y = -l.r;
        const a = 0.07 + Math.sin(l.f) * 0.035;
        const g = ctx.createRadialGradient(l.x, l.y, 0, l.x, l.y, l.r);
        g.addColorStop(0, l.dorada ? `rgba(243,210,150,${a})` : `rgba(255,140,170,${a})`);
        g.addColorStop(1, "rgba(0,0,0,0)");
        ctx.fillStyle = g;
        ctx.beginPath(); ctx.arc(l.x, l.y, l.r, 0, 6.28); ctx.fill();
      }
      for (const h of corazones) {
        h.y -= h.v; h.o += 0.012; h.x += Math.sin(h.o) * 0.35 * dpr;
        if (h.y < -30) Object.assign(h, corazon(false));
        const fade = Math.min(1, h.y / (H * 0.25));
        ctx.fillStyle = h.rosa ? `rgba(255,120,150,${h.a * fade})` : `rgba(243,210,150,${h.a * fade})`;
        dibujarCorazon(h.x, h.y, h.s);
      }
      for (const p of copos) {
        p.y += p.v; p.o += 0.01; p.x += Math.sin(p.o) * 0.35 * dpr;
        if (p.y > H + 10) Object.assign(p, copo(false));
        ctx.fillStyle = `rgba(255,255,255,${p.a})`;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 6.28); ctx.fill();
      }
      requestAnimationFrame(paso);
    })();
  }

  /* ---------- Confeti que cae ---------- */
  function confeti(n) {
    const cont = $("#confeti");
    const sim = ["🧡", "❤️", "✨", "🧡", "💛", "💖"];
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "cae";
      s.textContent = sim[i % sim.length];
      s.style.left = Math.random() * 100 + "vw";
      s.style.setProperty("--dx", Math.random() * 200 - 100 + "px");
      s.style.setProperty("--rot", Math.random() * 720 - 360 + "deg");
      s.style.animationDuration = 2.2 + Math.random() * 2 + "s";
      s.style.animationDelay = Math.random() * 0.5 + "s";
      s.style.fontSize = 14 + Math.random() * 16 + "px";
      cont.appendChild(s);
      setTimeout(() => s.remove(), 5000);
    }
  }

  /* ---------- Explosión de corazones desde un punto ---------- */
  function explosion(x, y, n, lejos) {
    const cont = $("#confeti");
    const sim = ["🧡", "❤️", "✨", "🧡", "💖"];
    for (let i = 0; i < n; i++) {
      const s = document.createElement("span");
      s.className = "estalla";
      s.textContent = sim[i % sim.length];
      const ang = (Math.PI * 2 * i) / n + Math.random() * 0.5;
      const dist = (lejos || 90) * (0.5 + Math.random() * 0.7);
      s.style.left = x + "px";
      s.style.top = y + "px";
      s.style.setProperty("--tx", Math.cos(ang) * dist + "px");
      s.style.setProperty("--ty", Math.sin(ang) * dist - 30 + "px");
      s.style.fontSize = 12 + Math.random() * 14 + "px";
      s.style.animationDuration = 0.9 + Math.random() * 0.6 + "s";
      cont.appendChild(s);
      setTimeout(() => s.remove(), 1700);
    }
  }
  function explosionEn(el, n, lejos) {
    const r = el.getBoundingClientRect();
    explosion(r.left + r.width / 2, r.top + r.height / 2, n, lejos);
  }
  // Fuegos artificiales de corazones (días 24 y 25)
  function fuegos(veces) {
    for (let i = 0; i < veces; i++) {
      setTimeout(() => explosion(innerWidth * (0.15 + Math.random() * 0.7), innerHeight * (0.15 + Math.random() * 0.45), 18, 130), i * 380);
    }
  }
  // Corazoncitos al tocar la pantalla
  document.addEventListener("pointerdown", (e) => {
    if (reducir || e.target.closest("button, iframe, video, a")) return;
    explosion(e.clientX, e.clientY, 5, 45);
  });

  /* ---------- Música romántica generada (original, sin derechos) ---------- */
  const Musica = (() => {
    let ctx, master, bus, timer, siguiente = 0, paso = 0, sonando = false;
    const VOL = 0.42;            // volumen general: bajito
    const negra = 60 / 64;       // tempo lento
    const corchea = negra / 2;
    // Progresión romántica: Cmaj7 · Am7 · Fmaj7 · G6 (MIDI)
    const acordes = [
      [48, 55, 60, 64, 67, 71],
      [45, 52, 57, 60, 64, 67],
      [41, 48, 53, 57, 60, 64],
      [43, 50, 55, 59, 62, 64]
    ];
    const arpegio = [3, 4, 5, 4, 3, 4, 2, 4];
    const hz = (m) => 440 * Math.pow(2, (m - 69) / 12);

    function reverbIR(seg) {
      const len = Math.floor(ctx.sampleRate * seg);
      const b = ctx.createBuffer(2, len, ctx.sampleRate);
      for (let c = 0; c < 2; c++) {
        const d = b.getChannelData(c);
        for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 2.6);
      }
      return b;
    }
    function crear() {
      ctx = new (window.AudioContext || window.webkitAudioContext)();
      master = ctx.createGain(); master.gain.value = 0;
      const filtro = ctx.createBiquadFilter(); filtro.type = "lowpass"; filtro.frequency.value = 2600;
      const rev = ctx.createConvolver(); rev.buffer = reverbIR(3.8);
      const seco = ctx.createGain(); seco.gain.value = 0.55;
      const mojado = ctx.createGain(); mojado.gain.value = 0.6;
      bus = ctx.createGain();
      bus.connect(seco); bus.connect(rev); rev.connect(mojado);
      seco.connect(filtro); mojado.connect(filtro); filtro.connect(master); master.connect(ctx.destination);
    }
    function nota(m, t, dur, vol, tipo, ataque) {
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = tipo; o.frequency.value = hz(m);
      g.gain.setValueAtTime(0.0001, t);
      g.gain.linearRampToValueAtTime(vol, t + ataque);
      g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
      o.connect(g); g.connect(bus);
      o.start(t); o.stop(t + dur + 0.05);
    }
    function programar() {
      while (siguiente < ctx.currentTime + 0.5) {
        const ac = acordes[Math.floor(paso / 8) % 4];
        const pos = paso % 8;
        if (pos === 0) {
          // colchón suave del acorde + bajo
          [ac[1], ac[2], ac[3], ac[4]].forEach((m) => nota(m, siguiente, negra * 4.6, 0.028, "triangle", 1.2));
          nota(ac[0] - 12, siguiente, negra * 4, 0.07, "sine", 0.05);
        }
        // caja de música
        if (Math.random() > 0.12) {
          const m = ac[arpegio[pos]] + 12;
          nota(m, siguiente, negra * 2.6, 0.045, "sine", 0.008);
          nota(m + 12, siguiente, negra * 1.2, 0.008, "sine", 0.008);
        }
        // melodía ocasional por encima
        if ((pos === 0 || pos === 5) && Math.random() < 0.55) {
          const m = ac[3 + Math.floor(Math.random() * 3)] + 24;
          nota(m, siguiente + 0.02, negra * 3.5, 0.02, "sine", 0.02);
        }
        siguiente += corchea;
        paso++;
      }
    }
    function empezar() {
      try {
        if (!ctx) crear();
        ctx.resume();
        if (sonando) return true;
        sonando = true;
        siguiente = ctx.currentTime + 0.15;
        master.gain.cancelScheduledValues(ctx.currentTime);
        master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
        master.gain.linearRampToValueAtTime(VOL, ctx.currentTime + 4);
        clearInterval(timer);
        timer = setInterval(programar, 120);
        programar();
        return true;
      } catch (e) { return false; }
    }
    function parar() {
      if (!ctx || !sonando) return;
      sonando = false;
      master.gain.cancelScheduledValues(ctx.currentTime);
      master.gain.setValueAtTime(master.gain.value, ctx.currentTime);
      master.gain.linearRampToValueAtTime(0, ctx.currentTime + 1);
      setTimeout(() => { if (!sonando) { clearInterval(timer); ctx.suspend(); } }, 1100);
    }
    return { empezar, parar, get sonando() { return sonando; } };
  })();

  // Botón de música (con archivo propio si CONFIG.musica tiene uno)
  const CLAVE_MUSICA = CLAVE + "-sin-musica";
  const silenciada = () => { try { return localStorage.getItem(CLAVE_MUSICA) === "1"; } catch (e) { return false; } };
  const audio = $("#audio");
  const btnMusica = $("#btn-musica");
  function musicaSuena() { return CONFIG.musica ? !audio.paused : Musica.sonando; }
  function encenderMusica() {
    if (CONFIG.musica) {
      audio.volume = 0.25;
      audio.play().catch(() => { CONFIG.musica = ""; Musica.empezar(); });
    } else Musica.empezar();
    btnMusica.textContent = "🔊";
  }
  function apagarMusica() {
    if (CONFIG.musica) audio.pause(); else Musica.parar();
    btnMusica.textContent = "🔇";
  }
  if (CONFIG.musica) audio.src = CONFIG.musica;
  btnMusica.hidden = false;
  btnMusica.addEventListener("click", () => {
    if (musicaSuena()) {
      apagarMusica();
      try { localStorage.setItem(CLAVE_MUSICA, "1"); } catch (e) {}
    } else {
      encenderMusica();
      try { localStorage.removeItem(CLAVE_MUSICA); } catch (e) {}
    }
  });

  /* ---------- Lucecitas de navidad ---------- */
  $$(".luces").forEach((l) => {
    const n = innerWidth < 640 ? 14 : 22;
    l.innerHTML = Array.from({ length: n }, (_, i) =>
      `<i style="animation-delay:${(Math.random() * 2.4).toFixed(2)}s;top:${Math.round(Math.sin((i / (n - 1)) * Math.PI) * 14)}px"></i>`).join("");
  });

  /* ---------- Arranque ---------- */
  $$(".js-para").forEach((e) => (e.textContent = CONFIG.para));
  $$(".js-de").forEach((e) => (e.textContent = CONFIG.de));
  document.title = `Para ${CONFIG.para} 🧡`;
  $("#btn-abrir").addEventListener("click", (e) => {
    explosionEn(e.currentTarget, 26, 120);
    if (!silenciada()) encenderMusica();
    setTimeout(iniciar, 450);
  });
  $("#btn-promesas").addEventListener("click", abrirPromesas);
  $("#btn-cuando").addEventListener("click", abrirCuando);

  /* ---------- Sobres "Ábrelo cuando..." ---------- */
  function abrirCuando() {
    const lista = typeof ABRIR_CUANDO !== "undefined" ? ABRIR_CUANDO : [];
    $("#modal-contenido").innerHTML = `<p class="dia-etiqueta">Para cuando lo necesites</p><h3>Ábrelo cuando…</h3>
      <p class="texto">Puedes abrirlos siempre que quieras, todas las veces que haga falta.</p>
      <div class="sobres">${lista.map((c, i) => `<button class="sobre" data-i="${i}">
        <span class="sobre-icono">${c.icono || "💌"}</span><span>…${esc(c.cuando)}</span></button>`).join("")}</div>
      <div class="sobre-texto" id="sobre-texto" hidden></div>`;
    $("#modal").hidden = false;
    document.body.style.overflow = "hidden";
  }
  document.addEventListener("click", (e) => {
    const b = e.target.closest(".sobre");
    if (!b) return;
    const c = ABRIR_CUANDO[Number(b.dataset.i)];
    $$(".sobre").forEach((x) => x.classList.toggle("elegido", x === b));
    const t = $("#sobre-texto");
    t.hidden = false;
    t.innerHTML = `<p class="vale-tag">Ábrelo cuando ${esc(c.cuando)}</p><p class="texto">${esc(c.texto)}</p><p class="firma">— ${esc(CONFIG.de)}</p>`;
    t.classList.remove("aparece"); void t.offsetWidth; t.classList.add("aparece");
    explosionEn(b, 10, 80);
    t.scrollIntoView({ behavior: "smooth", block: "nearest" });
  });

  /* ---------- Secreto: tocar 5 veces el corazón de la portada ---------- */
  let toquesCorazon = 0, timerCorazon;
  $("#corazon-secreto").addEventListener("click", (e) => {
    toquesCorazon++;
    clearTimeout(timerCorazon);
    timerCorazon = setTimeout(() => (toquesCorazon = 0), 1500);
    explosionEn(e.currentTarget, 4, 50);
    if (toquesCorazon >= 5) {
      toquesCorazon = 0;
      explosionEn(e.currentTarget, 40, 160);
      confeti(30);
      toast("Has encontrado el secreto: nuestro corazón es naranja, y es solo nuestro 🧡");
    }
  });

  if (TEST) {
    const r = $("#btn-reset");
    r.hidden = false;
    r.addEventListener("click", () => {
      try { localStorage.removeItem(CLAVE); localStorage.removeItem(CLAVE_MUSICA); } catch (e) {}
      location.reload();
    });
  }

  // Al salir de la web se pausa la música; al volver, sigue. Y si cambia el día, se actualiza.
  let sonabaAntes = false;
  document.addEventListener("visibilitychange", () => {
    if (document.hidden) {
      sonabaAntes = musicaSuena();
      if (sonabaAntes) apagarMusica();
    } else {
      if (sonabaAntes) encenderMusica();
      if ($("#calendario").classList.contains("activa")) renderCuadricula();
    }
  });

  fondo();
})();
