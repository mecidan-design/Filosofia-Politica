/* =====================================================================
   PARADAS DEL FRONTISPICIO · versión 4
   ---------------------------------------------------------------------
   El orden de esta lista es el orden del recorrido (→ o el control
   remoto). Cada parada tiene dos pasos: 1) zoom, marcas y pregunta;
   2) aparece el texto de "qué significa". Después de la última parada
   vienen "Dos columnas" y el cierre (más abajo).

   Campos:
     titulo, tipo   nombre grande y línea chica de arriba
     piezas         contornos que se iluminan (assets/zonas-trazos.js)
     lado           dónde va el texto: "izq", "der", "abajo" o "centro"
     camara         recuadro a mostrar, en píxeles del grabado [x0, y0, x1, y1]
     color          "t" (temporal, rojo), "e" (eclesiástico, mostaza) o nada
     gesto          animación de recorte: "salto", "blandir", "levantar"
     pivote         punto sobre el que gira el gesto "blandir" [x, y]
     marcas         círculos y líneas sobre el grabado, en píxeles:
                      { c: [x, y, radio] }           círculo
                      { e: [x, y, rx, ry] }          óvalo
                      { l: [[x, y], [x, y], ...] }   línea (3 puntos: curva)
                      flecha: true    con punta al final
                      color: "t"/"e"  (si falta, color papel)
                      despues: true   aparece recién con el texto
     pregunta       para la clase (se ve al llegar)
     dice           qué significa (aparece en el segundo paso)
     cita, ref      cita de Hobbes y página del Apunte

   Para cambiar un texto: solo lo que está entre comillas. Guardá y F5.
   Izquierda y derecha: siempre desde el lugar del espectador.
   ===================================================================== */

window.ZONAS = [

  { id: "epigrafe", titulo: "El epígrafe", tipo: "Arriba de todo",
    lado: "abajo", camara: [0, 0, 1930, 110], gesto: "levantar",
    marcas: [
      { l: [[228, 74], [376, 74]] },
      { e: [1600, 46, 120, 42], despues: true }
    ],
    pregunta: "¿En qué idioma está la frase? ¿Qué palabra se parece a «poder»?",
    dice: "«No hay poder sobre la tierra que se le compare» (Job 41:24). Hobbes le pone al Estado el nombre de ese monstruo bíblico: un poder que nadie iguala.",
    cita: { texto: "Ésta es la generación de aquel gran LEVIATÁN, o más bien (hablando con más reverencia), de aquel dios mortal, al cual debemos, bajo el Dios inmortal, nuestra paz y nuestra defensa.", fuente: "Hobbes, Leviatán, Cap. XVII" },
    ref: "Apunte, pp. 2 y 12" },

  { id: "gigante", titulo: "El gigante", tipo: "El soberano",
    lado: "der", camara: [600, 20, 1260, 880], gesto: "salto",
    marcas: [
      { c: [865, 225, 190] },
      { c: [930, 640, 70] },
      { l: [[720, 780], [745, 590], [800, 430]], flecha: true, despues: true },
      { l: [[1030, 780], [1000, 590], [935, 430]], flecha: true, despues: true }
    ],
    pregunta: "¿De qué está hecho el cuerpo? ¿Hacia dónde miran esas figuras?",
    dice: "Más de trescientas personas que miran a la cabeza: es el pacto. Cada uno autoriza a uno solo a representarlo, y la multitud se vuelve una sola persona, el Estado.",
    cita: { texto: "Es la unidad del representante, no la unidad de los representados, lo que hace la persona una.", fuente: "Hobbes, Leviatán, Cap. XVI" },
    ref: "Apunte, pp. 1, 10 y 12" },

  { id: "espada", titulo: "La espada", tipo: "Mano derecha del gigante", color: "t",
    lado: "der", camara: [0, 20, 640, 940], gesto: "blandir", pivote: [130, 830],
    marcas: [
      { c: [130, 830, 125], color: "t" },
      { l: [[235, 760], [535, 45]], color: "t", despues: true }
    ],
    pregunta: "¿Con qué mano sostiene la espada? ¿De qué lado la vemos nosotros?",
    dice: "El poder temporal: obligar, juzgar y hacer la guerra. Sin la espada, nadie está seguro de que el otro cumpla, y el pacto no vale nada.",
    cita: { texto: "Los pactos que no descansan en la espada no son más que palabras, sin fuerza para proteger al hombre, en modo alguno.", fuente: "Hobbes, Leviatán, Cap. XVII" },
    ref: "Apunte, pp. 2 y 11" },

  { id: "baculo", titulo: "El báculo", tipo: "Mano izquierda del gigante", color: "e",
    lado: "izq", camara: [1150, 20, 1930, 1000], gesto: "blandir", pivote: [1640, 580],
    marcas: [
      { c: [1640, 580, 120], color: "e" },
      { c: [1320, 170, 150], color: "e", despues: true }
    ],
    pregunta: "¿Qué tiene en la otra mano? ¿Quién usa ese objeto en una iglesia?",
    dice: "El poder espiritual, también en sus manos. El soberano decide qué doctrinas se enseñan, porque lo que la gente cree guía lo que hace.",
    cita: { texto: "Los actos de los hombres proceden de sus opiniones, y en el buen gobierno de las opiniones consiste el buen gobierno de los actos humanos.", fuente: "Hobbes, Leviatán, Cap. XVIII" },
    ref: "Apunte, pp. 2 y 14" },

  { id: "paisaje", titulo: "El paisaje y la ciudad", tipo: "Debajo del gigante",
    lado: "izq", camara: [700, 950, 1930, 1510],
    marcas: [
      { c: [1390, 1300, 200] },
      { c: [1060, 1390, 170] }
    ],
    pregunta: "¿Qué hay debajo del gigante? ¿Cómo sería este lugar si él no estuviera?",
    dice: "La paz que el soberano protege: una ciudad con casas, un fuerte e iglesias. Sin un poder común, dice Hobbes, hay guerra de todos contra todos.",
    cita: { texto: "…y la vida del hombre es solitaria, pobre, tosca, embrutecida y breve.", fuente: "Hobbes, Leviatán, Cap. XIII" },
    ref: "Apunte, pp. 1 y 4" },

  /* ---- Los diez paneles, de a pares. El color, los contornos y la línea
          que une el par se dibujan solos (como en "Dos columnas"). ---- */
  { id: "fila1", piezas: ["castillo", "iglesia"], lado: "centro", gesto: "levantar",
    titulo: "El castillo y la iglesia", tipo: "Paneles · fila 1 de 5",
    pregunta: "¿Qué edificio hay de cada lado? ¿Qué protege cada uno?",
    dice: "Las fortalezas del poder terrenal frente a las instituciones del culto.",
    ref: "Apunte, p. 2" },

  { id: "fila2", piezas: ["corona", "mitra"], lado: "centro", gesto: "levantar",
    titulo: "La corona y la mitra", tipo: "Paneles · fila 2 de 5",
    pregunta: "¿Quién lleva cada uno de estos objetos?",
    dice: "Las insignias del gobierno civil frente a la jerarquía de los sacerdotes.",
    ref: "Apunte, p. 2" },

  { id: "fila3", piezas: ["canon", "rayos"], lado: "centro", gesto: "levantar",
    titulo: "El cañón y los rayos", tipo: "Paneles · fila 3 de 5",
    pregunta: "A la izquierda, un cañón. ¿Qué sale del panel derecho? ¿Cómo castiga cada lado?",
    dice: "La fuerza física frente a las penas espirituales: los rayos son la excomunión.",
    ref: "Apunte, p. 2" },

  { id: "fila4", piezas: ["armas", "logica"], lado: "centro", gesto: "levantar",
    marcas: [ { e: [1615, 2380, 115, 105], color: "e", despues: true } ],
    titulo: "Las armas y la lógica", tipo: "Paneles · fila 4 de 5",
    pregunta: "A la derecha hay palabras escritas. ¿Cuáles pueden leer?",
    dice: "Las armas de la guerra frente a las de la discusión: «Syllogisme», «Dilemma», «Spiritual / Temporal».",
    ref: "Apunte, p. 2" },

  { id: "fila5", piezas: ["batalla", "concilio"], lado: "centro", gesto: "levantar",
    titulo: "La batalla y el concilio", tipo: "Paneles · fila 5 de 5",
    pregunta: "¿Qué hace la gente en cada panel?",
    dice: "El choque de los ejércitos frente a las disputas de las asambleas religiosas.",
    ref: "Apunte, p. 2" },

  { id: "cartela", titulo: "El título", tipo: "En el centro",
    lado: "der", camara: [560, 1640, 1345, 2300],
    marcas: [
      { l: [[770, 2156], [1292, 2156]], color: "e", despues: true },
      { l: [[1292, 2156], [1420, 2156]], color: "e", flecha: true, despues: true },
      { l: [[905, 2234], [1080, 2234]], color: "t", despues: true },
      { l: [[905, 2234], [470, 2234]], color: "t", flecha: true, despues: true }
    ],
    pregunta: "¿Con qué dos adjetivos describe el título a la república? ¿Con qué columna de paneles va cada uno?",
    dice: "Una república «Ecclesiasticall and Civil»: cada adjetivo nombra una columna de paneles, y las dos quedan bajo un mismo poder.",
    ref: "Apunte, pp. 1 y 2" }
];

/* Vista "Dos columnas": viene después del título (o con la tecla C). */
window.COLUMNAS = {
  izquierda: { rotulo: "Poder temporal", lado: "Izquierda del espectador", lista: "castillo · corona · cañón · armas · batalla" },
  derecha:   { rotulo: "Poder eclesiástico", lado: "Derecha del espectador", lista: "iglesia · mitra · rayos · lógica · concilio" },
  cierre: "Las dos columnas terminan en las manos de uno solo. Para Hobbes, dividir el poder lleva a la guerra civil.",
  cita: { texto: "Un reino intrínsecamente dividido no puede subsistir.", fuente: "Hobbes, Leviatán, Cap. XVIII · Apunte, pp. 13 y 15" }
};

/* Portada y cierre: el grabado entero, con el texto en el margen. */
window.PORTADA = {
  tipo: "Thomas Hobbes · 1651", titulo: "Leviatán", lado: "izq",
  pregunta: "Cliqueá una parte del grabado o apretá → para empezar."
};
window.CIERRE = {
  tipo: "Para cerrar", titulo: "El Leviatán en una imagen", lado: "der",
  marcas: [
    { c: [865, 225, 190] },
    { c: [130, 830, 125], color: "t" },
    { c: [1640, 580, 120], color: "e" }
  ],
  pregunta: "¿Qué pasaría si el gigante soltara la espada? ¿Y si la espada y el báculo estuvieran en manos distintas?",
  dice: "Sin un poder común, guerra de todos contra todos.\nPor el pacto, la multitud se vuelve una persona.\nEse soberano tiene la espada y el báculo: un poder que no se divide.",
  ref: "Apunte, pp. 1, 4, 12 y 13"
};
