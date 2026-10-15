/* =====================================================================
   Frontispicio del Leviatán · versión 4
   ---------------------------------------------------------------------
   Todo con el estilo de "Dos columnas": el grabado grande, círculos y
   líneas sobre la imagen, y el texto sencillo al costado.
   - Recorrido: portada → [zoom y pregunta → qué significa] × 11 paradas
     → Dos columnas → cierre. → avanza un paso, ← lo deshace.
   - Zoom libre: rueda del mouse, + y −, arrastrar. 0 vuelve al encuadre.
   - Animación de recortes de papel (a lo Terry Gilliam): la parte se
     despega del grabado y se mueve a saltos, como en stop motion.
   Los textos y las marcas están en assets/zonas.js.
   ===================================================================== */
(function () {
  'use strict';

  var W = 1930, H = 3078;                  // tamaño del grabado en píxeles
  var ZONAS = window.ZONAS, TRAZOS = window.TRAZOS, COL = window.COLUMNAS;
  var PORTADA = window.PORTADA, CIERRE = window.CIERRE;
  var SVGNS = 'http://www.w3.org/2000/svg';
  var $ = function (id) { return document.getElementById(id); };
  var visor = $('visor'), lamina = $('lamina'), texto = $('texto');
  var quieto = matchMedia('(prefers-reduced-motion: reduce)').matches;

  var paradaDePieza = {};
  ZONAS.forEach(function (z, i) {
    z.piezas = z.piezas || [z.id];
    z.piezas.forEach(function (p) { paradaDePieza[p] = i; });
  });

  /* ---------- Pasos del recorrido ---------- */
  var PASOS = [{ t: 'portada' }];
  ZONAS.forEach(function (z, i) { PASOS.push({ t: 'zona', i: i, r: false }, { t: 'zona', i: i, r: true }); });
  var PASO_COL = PASOS.push({ t: 'columnas' }) - 1;
  PASOS.push({ t: 'cierre', r: false }, { t: 'cierre', r: true });
  var ULTIMO = PASOS.length - 1;
  function pasoDeZona(i) { return 1 + 2 * i; }

  var pos = 0, antesDeCol = 0;

  /* ---------- Geometría ---------- */
  function cajaDe(d) {
    var n = d.match(/-?\d+(\.\d+)?/g).map(Number);
    var x0 = Infinity, y0 = Infinity, x1 = -Infinity, y1 = -Infinity;
    for (var i = 0; i < n.length; i += 2) {
      x0 = Math.min(x0, n[i]); x1 = Math.max(x1, n[i]);
      y0 = Math.min(y0, n[i + 1]); y1 = Math.max(y1, n[i + 1]);
    }
    return [Math.max(0, x0), Math.max(0, y0), Math.min(W, x1), Math.min(H, y1)];
  }
  function unir(a, b) { return [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])]; }
  function cajaDeZona(z) { return z.camara || z.piezas.map(function (p) { return cajaDe(TRAZOS[p]); }).reduce(unir); }
  function angosto() { return visor.clientWidth < 760; }
  function anchoTexto() { return Math.max(300, Math.min(640, visor.clientWidth * 0.34)); }

  /* ---------- Cámara ----------
     Encuadra la parte en el lado del visor que el texto deja libre. */
  var cam = null, cajaActual = null, ladoActual = null;
  function entero() { return Math.min(visor.clientWidth / W, visor.clientHeight / H) * 0.97; }
  function encuadre(caja, lado) {
    var w = visor.clientWidth, h = visor.clientHeight;
    var fx = 0, fy = 0, fw = w, fh = h, s, cx, cy;
    if (!caja) { s = entero(); cx = W / 2; cy = H / 2; }
    else {
      if (angosto()) fh = h * 0.6;
      else if (lado === 'izq') { fx = anchoTexto(); fw = w - fx; }
      else if (lado === 'der') fw = w - anchoTexto();
      else if (lado === 'abajo') fh = h * 0.36;
      var bw = caja[2] - caja[0], bh = caja[3] - caja[1];
      s = Math.min(fw / (bw * 1.08), fh / (bh * 1.08));
      s = Math.max(entero(), Math.min(s, 2.6));   // más de 2,6 se ve borroso
      cx = (caja[0] + caja[2]) / 2; cy = (caja[1] + caja[3]) / 2;
    }
    var x = fx + fw / 2 - cx * s, y = fy + fh / 2 - cy * s;
    x = W * s <= w ? (w - W * s) / 2 : Math.min(0, Math.max(w - W * s, x));
    y = H * s <= h ? (h - H * s) / 2 : Math.min(0, Math.max(h - H * s, y));
    return { s: s, x: x, y: y };
  }
  function aplicar(c, sinViaje) {
    cam = c;
    document.body.classList.toggle('sin-viaje', !!sinViaje);
    lamina.style.transform = 'translate(' + c.x.toFixed(1) + 'px,' + c.y.toFixed(1) + 'px) scale(' + c.s.toFixed(4) + ')';
    if (sinViaje) { lamina.getBoundingClientRect(); document.body.classList.remove('sin-viaje'); }
    // las marcas tienen el mismo grosor en pantalla a cualquier zoom
    $('marcas').style.strokeWidth = (7 / c.s).toFixed(2);
    ubicarTexto();
    ubicarRotulos();
  }
  function encuadrar(sinViaje) { aplicar(encuadre(cajaActual, ladoActual), sinViaje); }
  new ResizeObserver(function () { encuadrar(true); ajustarLetra(); }).observe(visor);

  /* ---------- Contornos tocables ---------- */
  var capaZonas = $('zonas'), foco = $('foco'), nodos = {};
  ['epigrafe', 'paisaje', 'gigante', 'espada', 'baculo', 'cartela',
   'castillo', 'iglesia', 'corona', 'mitra', 'canon', 'rayos', 'armas', 'logica', 'batalla', 'concilio']
    .forEach(function (id) {
      var i = paradaDePieza[id];
      var g = el('g', { 'class': 'zona', tabindex: '0', role: 'button', 'aria-label': ZONAS[i].titulo });
      g.appendChild(el('path', { d: TRAZOS[id] }));
      g.addEventListener('click', function () { ir(pasoDeZona(i)); });
      g.addEventListener('keydown', function (ev) {
        if (ev.key === 'Enter') { ev.preventDefault(); ev.stopPropagation(); ir(pasoDeZona(i)); }
      });
      capaZonas.appendChild(g);
      nodos[id] = g;
    });
  function el(tag, attrs, padre) {
    var e = document.createElementNS(SVGNS, tag);
    for (var k in attrs) e.setAttribute(k, attrs[k]);
    if (padre) padre.appendChild(e);
    return e;
  }

  function pintarFoco(z) {
    if (z) foco.setAttribute('d', 'M-200 -200 H' + (W + 200) + ' V' + (H + 200) + ' H-200 Z ' +
      z.piezas.map(function (p) { return TRAZOS[p]; }).join(' '));
    document.body.classList.toggle('con-foco', !!z);
  }

  /* ---------- Marcas: círculos y líneas que se dibujan solos ---------- */
  var capaMarcas = $('marcas');
  function flechaEn(p, q) {
    var ang = Math.atan2(q[1] - p[1], q[0] - p[0]), L = 60, abre = 0.55;
    return 'M' + (q[0] - L * Math.cos(ang - abre)) + ' ' + (q[1] - L * Math.sin(ang - abre)) +
           ' L' + q[0] + ' ' + q[1] + ' L' + (q[0] - L * Math.cos(ang + abre)) + ' ' + (q[1] - L * Math.sin(ang + abre));
  }
  function marcar(lista, retraso) {
    var d = retraso;
    (lista || []).forEach(function (m) {
      var clase = 'marca ' + (m.color ? 'm-' + m.color : 'm-papel'), e;
      if (m.c) e = el('circle', { cx: m.c[0], cy: m.c[1], r: m.c[2] });
      else if (m.e) e = el('ellipse', { cx: m.e[0], cy: m.e[1], rx: m.e[2], ry: m.e[3] });
      else {
        var p = m.l;
        e = el('path', { d: p.length === 3 ? 'M' + p[0] + ' Q' + p[1] + ' ' + p[2] : 'M' + p.join(' L') });
      }
      e.setAttribute('class', clase + ' trazar');
      e.setAttribute('pathLength', '1');
      e.style.animationDelay = d + 's';
      capaMarcas.appendChild(e);
      if (m.flecha) {
        var n = m.l.length, punta = el('path', { d: flechaEn(m.l[n - 2], m.l[n - 1]), 'class': clase + ' punta' }, capaMarcas);
        punta.style.animationDelay = (d + 0.6) + 's';
      }
      d += 0.25;
    });
  }
  // los dos paneles de un par: colores de "Dos columnas" y la línea que los une
  function marcarPar(z, retraso) {
    var a = cajaDe(TRAZOS[z.piezas[0]]), b = cajaDe(TRAZOS[z.piezas[1]]);
    [['col-temporal', z.piezas[0]], ['col-eclesiastico', z.piezas[1]]].forEach(function (par, k) {
      var p = el('path', { d: TRAZOS[par[1]], 'class': par[0] + ' aparecer' }, capaMarcas);
      p.style.animationDelay = (retraso + k * 0.3) + 's';
    });
    var ya = (a[1] + a[3]) / 2, yb = (b[1] + b[3]) / 2;
    var l = el('path', { d: 'M' + (a[2] - 20) + ' ' + ya + ' L' + (b[0] + 20) + ' ' + yb, 'class': 'col-par aparecer' }, capaMarcas);
    l.style.animationDelay = (retraso + 0.6) + 's';
  }

  /* ---------- Recortes de papel (Gilliam) ---------- */
  var capaRecortes = $('recortes'), defs = $('recortes-defs');
  function recortar(z, retraso) {
    capaRecortes.innerHTML = ''; defs.innerHTML = '';
    if (!z.gesto || quieto) return;
    z.piezas.forEach(function (p, k) {
      var caja = cajaDe(TRAZOS[p]);
      var origen = z.pivote || [(caja[0] + caja[2]) / 2, (caja[1] + caja[3]) / 2];
      el('path', { d: TRAZOS[p] }, el('clipPath', { id: 'rc-' + p }, defs));
      var hueco = el('path', { d: TRAZOS[p], 'class': 'hueco' }, capaRecortes);
      var g = el('g', { 'class': 'recorte gesto-' + z.gesto + (k ? ' contra' : '') }, capaRecortes);
      g.style.transformOrigin = origen[0] + 'px ' + origen[1] + 'px';
      g.style.animationDelay = hueco.style.animationDelay = retraso + 's';
      el('image', { href: 'assets/grabado-1651.jpg', width: W, height: H, 'clip-path': 'url(#rc-' + p + ')' }, g);
      g.addEventListener('animationend', function () { g.remove(); hueco.remove(); });
    });
  }

  /* ---------- Texto al costado ---------- */
  function linea(clase, t) {
    var s = document.createElement('span'); s.className = clase; s.textContent = t;
    texto.appendChild(s); return s;
  }
  function escribir(d, color, pie) {
    texto.innerHTML = '';
    texto.className = 'texto ' + (d.lado || 'der');
    linea('rc-lado', d.tipo);
    linea('rc-titulo' + (color ? ' c-' + color : ''), d.titulo);
    linea('rc-lista', d.pregunta);
    texto.dataset.pie = pie || '';
    escalonar(0.45);
  }
  function agregarRespuesta(d) {
    linea('rc-cierre', d.dice);
    if (d.cita) { linea('rc-cita', '“' + d.cita.texto + '”'); linea('rc-fuente', d.cita.fuente); }
    linea('rc-ref', d.ref + (texto.dataset.pie ? ' · ' + texto.dataset.pie : ''));
    escalonar(0);
  }
  function quitarRespuesta() {
    Array.prototype.slice.call(texto.querySelectorAll('.rc-cierre, .rc-cita, .rc-fuente, .rc-ref'))
      .forEach(function (s) { s.remove(); });
  }
  // cada renglón nuevo entra a saltos, uno después del otro
  function escalonar(desde) {
    var d = desde;
    Array.prototype.forEach.call(texto.querySelectorAll('span:not(.puesto)'), function (s) {
      s.classList.add('puesto'); s.style.animationDelay = d + 's'; d += 0.12;
    });
    ajustarLetra();
  }
  // con el control remoto no se puede desplazar: si el texto no entra, la letra baja un poco
  function ajustarLetra() {
    if (texto.hidden || !texto.firstChild || angosto()) return;   // en el celular se desplaza con el dedo
    var k = 1, max = visor.clientHeight * (texto.classList.contains('abajo') || angosto() ? 0.58 : 0.92);
    texto.style.setProperty('--ajuste', k);
    while (texto.scrollHeight > max && k > 0.6) { k -= 0.04; texto.style.setProperty('--ajuste', k.toFixed(2)); }
  }
  function ubicarTexto() {
    if (!cam) return;
    var w = visor.clientWidth, m = Math.max(14, w * 0.025), st = texto.style;
    st.left = st.right = st.width = '';
    if (angosto()) { $('velo').hidden = true; return; }
    var lado = ladoActual, ancho;
    if (lado === 'centro') {          // entre los dos paneles, sobre la tela del título
      var x0 = cam.x + 560 * cam.s, x1 = cam.x + 1330 * cam.s;
      st.left = x0 + 'px'; st.width = Math.max(200, x1 - x0) + 'px';
    } else if (lado === 'izq' || lado === 'der') {
      ancho = cajaActual ? anchoTexto() : Math.max(0, cam.x);   // con el grabado entero, en el margen
      st.width = Math.max(0, ancho - 2 * m) + 'px';
      if (lado === 'izq') st.left = m + 'px'; else st.right = m + 'px';
    }
    var velo = $('velo');
    velo.className = 'velo ' + (lado || '');
    velo.hidden = !cajaActual || angosto() || lado === 'centro';
    visor.style.setProperty('--ancho-texto', anchoTexto() + 'px');
  }

  /* ---------- Ir a un paso ---------- */
  function ir(n) {
    n = Math.max(0, Math.min(ULTIMO, n));
    var antes = PASOS[pos], paso = PASOS[n];
    if (paso.t === 'columnas' && antes.t !== 'columnas') antesDeCol = pos;
    var mismaParada = antes.t === paso.t && antes.i === paso.i && n !== pos;
    pos = n;

    var columnas = paso.t === 'columnas';
    document.body.classList.toggle('vista-columnas', columnas);
    if (columnas) { var dib = $('columnas-dibujo'); dib.classList.remove('anima'); dib.getBoundingClientRect(); dib.classList.add('anima'); }
    $('btn-columnas').setAttribute('aria-pressed', columnas ? 'true' : 'false');
    texto.hidden = columnas;

    var d = paso.t === 'zona' ? ZONAS[paso.i] : paso.t === 'cierre' ? CIERRE : paso.t === 'portada' ? PORTADA : null;

    // mismo lugar, solo se muestra u oculta "qué significa": la cámara no se mueve
    if (mismaParada) {
      capaMarcas.querySelectorAll('.despues').forEach(function (e) { e.remove(); });
      if (paso.r) { agregarRespuesta(d); marcarDespues(d, 0); } else quitarRespuesta();
      return;
    }

    capaMarcas.innerHTML = '';
    capaRecortes.innerHTML = '';
    cajaActual = paso.t === 'zona' ? cajaDeZona(d) : null;
    ladoActual = d ? d.lado : null;
    pintarFoco(paso.t === 'zona' ? d : null);
    var llegada = quieto ? 0 : 0.85;   // lo que dura el viaje de la cámara

    if (d) {
      var color = d.color || null;
      escribir(d, color, paso.t === 'zona' ? 'Parte ' + (paso.i + 1) + ' de ' + ZONAS.length : paso.t === 'cierre' ? 'Fin del recorrido · Inicio: volver a empezar' : '');
      if (paso.r) agregarRespuesta(d);
      if (paso.t === 'zona' && d.piezas.length === 2) marcarPar(d, llegada);
      marcar((d.marcas || []).filter(function (m) { return !m.despues; }), llegada + 0.2);
      if (paso.r) marcarDespues(d, llegada + 0.6);
      if (paso.t === 'zona') recortar(d, llegada);
    }
    aplicar(encuadre(cajaActual, ladoActual));
  }
  function marcarDespues(d, retraso) {
    var antes = capaMarcas.childNodes.length;
    marcar((d.marcas || []).filter(function (m) { return m.despues; }), retraso);
    for (var k = antes; k < capaMarcas.childNodes.length; k++) capaMarcas.childNodes[k].classList.add('despues');
  }

  function siguiente() { ir(pos + 1); }
  function anterior() { ir(pos - 1); }
  function revelar() {
    var p = PASOS[pos];
    if (p.t === 'zona' || p.t === 'cierre') ir(p.r ? pos - 1 : pos + 1);
  }
  function alternarColumnas() { ir(PASOS[pos].t === 'columnas' ? antesDeCol : PASO_COL); }

  /* ---------- Zoom libre ---------- */
  function zoomEn(px, py, f) {
    var s2 = Math.max(entero() * 0.8, Math.min(4, cam.s * f));
    aplicar({ s: s2, x: px - (px - cam.x) * s2 / cam.s, y: py - (py - cam.y) * s2 / cam.s }, true);
  }
  visor.addEventListener('wheel', function (ev) {
    ev.preventDefault();
    var r = visor.getBoundingClientRect();
    zoomEn(ev.clientX - r.left, ev.clientY - r.top, Math.exp(-ev.deltaY * 0.0015));
  }, { passive: false });

  var arrastre = null, ignorarClic = false;
  visor.addEventListener('pointerdown', function (ev) {
    if (ev.button !== 0) return;
    arrastre = { x: ev.clientX, y: ev.clientY, cx: cam.x, cy: cam.y, moviendo: false };
  });
  document.addEventListener('pointermove', function (ev) {
    if (!arrastre) return;
    var dx = ev.clientX - arrastre.x, dy = ev.clientY - arrastre.y;
    if (!arrastre.moviendo && Math.abs(dx) + Math.abs(dy) < 6) return;
    arrastre.moviendo = true;
    document.body.classList.add('arrastrando');
    aplicar({ s: cam.s, x: arrastre.cx + dx, y: arrastre.cy + dy }, true);
  });
  document.addEventListener('pointerup', function () {
    if (arrastre && arrastre.moviendo) { ignorarClic = true; setTimeout(function () { ignorarClic = false; }, 0); }
    arrastre = null;
    document.body.classList.remove('arrastrando');
  });
  // después de arrastrar, soltar el botón no abre la parte que quedó abajo
  visor.addEventListener('click', function (ev) { if (ignorarClic) { ev.stopPropagation(); ev.preventDefault(); } }, true);

  /* ---------- Vista "Dos columnas" ---------- */
  var dibujo = $('columnas-dibujo');
  (function armarColumnas() {
    var izq = ['castillo', 'corona', 'canon', 'armas', 'batalla'];
    var der = ['iglesia', 'mitra', 'rayos', 'logica', 'concilio'];
    var orden = 0;
    function trazo(d, clase) {
      var p = el('path', { d: d, 'class': clase }, dibujo);
      p.style.setProperty('--orden', orden++);
      return p;
    }
    izq.forEach(function (id) { trazo(TRAZOS[id], 'col-temporal'); });
    der.forEach(function (id) { trazo(TRAZOS[id], 'col-eclesiastico'); });
    izq.forEach(function (id, k) {
      var a = cajaDe(TRAZOS[id]), b = cajaDe(TRAZOS[der[k]]);
      trazo('M' + (a[2] - 20) + ' ' + (a[1] + a[3]) / 2 + ' L' + (b[0] + 20) + ' ' + (b[1] + b[3]) / 2, 'col-par');
    });
    function flecha(d, fin, previo, clase) {
      trazo(d, 'col-flecha ' + clase);
      var ang = Math.atan2(fin[1] - previo[1], fin[0] - previo[0]), L = 110, abre = 0.55;
      var p1 = [fin[0] - L * Math.cos(ang - abre), fin[1] - L * Math.sin(ang - abre)];
      var p2 = [fin[0] - L * Math.cos(ang + abre), fin[1] - L * Math.sin(ang + abre)];
      trazo('M' + p1.join(' ') + ' L' + fin.join(' ') + ' L' + p2.join(' '), 'col-flecha ' + clase);
    }
    flecha('M300 1525 C 300 1240, 200 1120, 175 990', [175, 990], [200, 1120], 't');
    flecha('M1630 1525 C 1630 1150, 1560 900, 1610 745', [1610, 745], [1560, 900], 'e');
    var c1 = el('circle', { cx: 150, cy: 840, r: 150, 'class': 'col-mano t' }, dibujo); c1.style.setProperty('--orden', orden++);
    var c2 = el('circle', { cx: 1625, cy: 585, r: 140, 'class': 'col-mano e' }, dibujo); c2.style.setProperty('--orden', orden++);
  })();

  function rotulo(elem, c, conCierre) {
    elem.innerHTML = '';
    function ln(clase, t) { var s = document.createElement('span'); s.className = clase; s.textContent = t; elem.appendChild(s); }
    ln('rc-lado', c.lado); ln('rc-titulo', c.rotulo); ln('rc-lista', c.lista);
    if (conCierre) {
      ln('rc-cierre', COL.cierre);
      ln('rc-cita', '“' + COL.cita.texto + '”');
      ln('rc-fuente', COL.cita.fuente);
    }
  }
  rotulo($('rotulo-izq'), COL.izquierda, false);
  rotulo($('rotulo-der'), COL.derecha, true);

  function ubicarRotulos() {
    var columnas = PASOS[pos].t === 'columnas';
    var w = visor.clientWidth, ancho = W * cam.s;
    var margen = cam.x, m = Math.max(12, w * 0.025);
    var izq = $('rotulo-izq'), der = $('rotulo-der');
    izq.style.left = m + 'px'; izq.style.width = Math.max(0, margen - 2 * m) + 'px';
    der.style.left = (cam.x + ancho + m) + 'px'; der.style.width = Math.max(0, w - cam.x - ancho - 2 * m) + 'px';
    izq.hidden = der.hidden = !(columnas && margen > 180);
  }

  /* ---------- Pantalla completa, ayuda y pantalla negra ---------- */
  function pantallaCompleta() {
    if (document.fullscreenElement) document.exitFullscreen();
    else if (document.documentElement.requestFullscreen) document.documentElement.requestFullscreen().catch(function () {});
  }
  function ayuda(si) {
    $('ayuda').hidden = !si;
    if (si) $('btn-ayuda-cerrar').focus(); else $('btn-ayuda').blur();
  }
  function negro(si) { $('cortina').hidden = !si; }

  /* ---------- Teclado y control remoto ---------- */
  var NAVEGA = ['ArrowRight', 'PageDown', 'ArrowLeft', 'PageUp', 'Enter', ' ', 'Spacebar', 'Home', 'End', 'Escape'];
  document.addEventListener('keydown', function (ev) {
    if (ev.altKey || ev.ctrlKey || ev.metaKey) return;
    if (!$('ayuda').hidden) { ev.preventDefault(); ayuda(false); return; }
    if (!$('cortina').hidden) { ev.preventDefault(); negro(false); return; }
    if (ev.repeat && NAVEGA.indexOf(ev.key) >= 0) { ev.preventDefault(); return; }
    var w = visor.clientWidth, h = visor.clientHeight;
    switch (ev.key) {
      case 'ArrowRight': case 'PageDown': case 'Enter':
        ev.preventDefault(); siguiente(); break;
      case 'ArrowLeft': case 'PageUp':
        ev.preventDefault(); anterior(); break;
      case ' ': case 'Spacebar':
        ev.preventDefault(); revelar(); break;
      case 'Home': case 'Escape':
        ev.preventDefault(); ir(0); break;
      case 'End':
        ev.preventDefault(); ir(ULTIMO - 1); break;
      case '+': case '=':
        zoomEn(w / 2, h / 2, 1.3); break;
      case '-': case '_':
        zoomEn(w / 2, h / 2, 1 / 1.3); break;
      case '0':
        encuadrar(false); break;
      case 'c': case 'C':
        alternarColumnas(); break;
      case 'f': case 'F':
        pantallaCompleta(); break;
      case 'b': case 'B': case '.':
        negro(true); break;
      case '?': case 'h': case 'H':
        ayuda(true); break;
    }
  });

  // el contorno bajo el mouse se ve solo mientras se mueve el mouse
  var reposo;
  document.addEventListener('mousemove', function () {
    document.body.classList.add('con-mouse');
    clearTimeout(reposo);
    reposo = setTimeout(function () { document.body.classList.remove('con-mouse'); }, 2500);
  });

  $('btn-recorrido').addEventListener('click', function () { ir(1); });
  $('btn-columnas').addEventListener('click', alternarColumnas);
  $('btn-pantalla').addEventListener('click', pantallaCompleta);
  $('btn-ayuda').addEventListener('click', function () { ayuda(true); });
  $('btn-ayuda-cerrar').addEventListener('click', function () { ayuda(false); });
  $('cortina').addEventListener('click', function () { negro(false); });
  document.querySelectorAll('button').forEach(function (b) {
    b.addEventListener('mouseup', function () { b.blur(); });
  });

  cam = encuadre(null);
  ir(0);
  encuadrar(true);
})();
