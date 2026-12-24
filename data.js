/* =========================================================
   AQUÍ CAMBIAS TODO EL CONTENIDO 🧡
   - Si no pones una foto, el día se ve igual de bonito solo con el texto.
   - Fotos:   súbelas a /fotos con el nombre que pone en "archivo".
   - Vídeo:   tipo "video" con youtube: "ID" o archivo: "videos/x.mp4".
   - Tipos:   "frase", "foto", "video", "vale", "promesa", "razones", "carta", "cancion"
   - Las "promesas" se van guardando en el botón "Mis promesas".
   - Los "vales" tienen un botón Canjear que te manda un WhatsApp.
   ========================================================= */

const CONFIG = {
  para: "Julia",
  de: "Fran",
  inicio: "2025-09-25",      // el día que empezasteis
  anio: 2026,
  whatsapp: "34602453829",   // número de Fran (con prefijo 34)
  musica: ""                 // vacío = música romántica generada. Si tenéis canción: "musica/nuestra.mp3"
};

const DIAS = [
  { dia: 1, tipo: "frase", titulo: "Antes de empezar",
    texto: "Mi amor, sé que estos meses no han sido fáciles, y sé que parte de eso ha sido culpa mía.\n\nNo quería decírtelo solo con palabras. Por eso he hecho esto: un detalle cada día hasta Navidad. Algunos son recuerdos, otros son planes y otros son promesas.\n\nTodos son de verdad." },

  { dia: 2, tipo: "foto", titulo: "Donde empezó todo", archivo: "fotos/dia2.jpg",
    texto: "El 25 de septiembre de 2025 empezó lo nuestro.\n\nDesde entonces has visto lo mejor de mí y también lo peor. Y aun así sigues aquí. Eso no lo doy por hecho." },

  { dia: 3, tipo: "vale", titulo: "Un paseo sin prisa",
    texto: "Sin móvil y sin mirar la hora. Tú eliges el sitio y yo llevo una sudadera de más por si te da frío." },

  { dia: 4, tipo: "promesa", titulo: "Ser más delicado",
    texto: "Sé que a veces soy muy bruto: en cómo hablo, en cómo reacciono, en cómo digo las cosas.\n\nMe comprometo a pararme antes de contestar y a tratarte con la delicadeza que te mereces. Siempre, también cuando estemos enfadados." },

  { dia: 5, tipo: "vale", titulo: "Buscar nuestra canción",
    texto: "Todavía no tenemos canción. Este vale es para una tarde juntos poniéndonos canciones el uno al otro, hasta que suene una y los dos digamos: «es esta»." },

  { dia: 6, tipo: "razones", titulo: "Razones por las que te quiero",
    texto: "Toca el botón cada vez que lo necesites.",
    razones: [
      "Porque contigo quiero ser mejor persona.",
      "Porque sigues aquí incluso cuando yo no te lo pongo fácil.",
      "Por tu forma de querer, que es más bonita que la mía y de la que aprendo.",
      "Porque cuando estamos bien, todo lo demás pesa menos.",
      "Por tu paciencia, que sé que no es infinita y aun así me la das.",
      "Porque eres la persona con la que quiero compartir lo bueno.",
      "Porque me haces reír incluso en los días malos.",
      "Porque eres tú. Y no hay otra razón más grande que esa."
    ] },

  { dia: 7, tipo: "promesa", titulo: "Lo de mis padres",
    texto: "Sé que la situación con mis padres también nos ha afectado, y que tú no tienes por qué cargar con ello.\n\nMe comprometo a gestionarlo yo, a cuidarte en medio de todo eso y a que nunca sientas que estás sola o en segundo plano." },

  { dia: 8, tipo: "vale", titulo: "Una peli con manta",
    texto: "Tú eliges la peli, aunque sea la que ya hemos visto mil veces. Yo pongo las palomitas y los mimos." },

  { dia: 9, tipo: "frase", titulo: "Sigo aquí",
    texto: "Estos regalos te llegan tarde, como yo con algunas cosas. Pero llegan.\n\nHay días en los que nos cuesta más y días en los que levantamos cabeza. En todos ellos te sigo eligiendo. 🧡\n\nA partir de mañana, uno cada día." },

  { dia: 10, tipo: "foto", titulo: "Tu sonrisa", archivo: "fotos/dia10.jpg",
    texto: "Si tuviera que quedarme con una sola cosa de estos meses, sería tu sonrisa.\n\nQuiero ser el motivo de ella muchas más veces, y de tus enfados muchas menos." },

  { dia: 11, tipo: "promesa", titulo: "Los detalles",
    texto: "Quiero ser más detallista, y no solo en fechas especiales.\n\nUn mensaje a media mañana, acordarme de lo que me cuentas, preguntarte cómo te ha ido y escuchar la respuesta. Me comprometo a que lo notes en el día a día." },

  { dia: 12, tipo: "frase", titulo: "Lo que no te digo lo suficiente",
    texto: "Que me encanta cómo eres.\nQue me siento afortunado de tenerte.\nQue me importas más de lo que a veces sé demostrar.\n\nA partir de ahora te lo voy a decir más. Y te lo voy a demostrar más." },

  { dia: 13, tipo: "vale", titulo: "Una cena sin móviles",
    texto: "Solo tú, yo y la conversación. Elige el sitio, que invito yo." },

  { dia: 14, tipo: "frase", titulo: "Perdón",
    texto: "Por las veces que he sido brusco.\nPor las veces que no te he escuchado como te merecías.\nPor las veces que te he hecho sentir menos de lo que eres.\n\nNo te pido que lo olvides. Solo quiero que sepas que lo veo, y que estoy cambiando." },

  { dia: 15, tipo: "foto", titulo: "Nosotros", archivo: "fotos/dia15.jpg",
    texto: "Me gusta mirar atrás y vernos. Me gusta todavía más pensar en todo lo que nos queda." },

  { dia: 16, tipo: "frase", titulo: "Gracias",
    texto: "Gracias por tu paciencia.\nGracias por quedarte en los días difíciles.\nGracias por ver en mí cosas buenas incluso cuando a mí me cuesta verlas.\n\nNo sé si te lo he agradecido alguna vez como toca. Hoy sí." },

  { dia: 17, tipo: "promesa", titulo: "Escucharte de verdad",
    texto: "Me comprometo a escucharte de verdad: sin interrumpirte, sin ponerme a la defensiva y aunque lo que me digas no me guste.\n\nLo que sientes importa, y quiero que siempre puedas contármelo." },

  { dia: 18, tipo: "vale", titulo: "Un plan sorpresa",
    texto: "No te digo qué es. Yo me encargo de todo, tú solo tienes que decirme qué día te viene bien." },

  { dia: 19, tipo: "foto", titulo: "Lo que me ilusiona", archivo: "fotos/dia19.jpg",
    texto: "Me ilusiona que sigamos creciendo juntos.\n\nQue dentro de un tiempo miremos atrás y digamos: «lo pasamos mal, pero salimos de ahí más fuertes»." },

  { dia: 20, tipo: "foto", titulo: "Mi foto favorita de ti", archivo: "fotos/dia20.jpg",
    texto: "Podría ver esta foto mil veces. Pero te prefiero a ti, en persona, a mi lado." },

  { dia: 21, tipo: "promesa", titulo: "Quererte bien",
    texto: "No quiero quererte solo mucho, quiero quererte bien: con calma, con respeto y con hechos.\n\nMe comprometo a demostrártelo cada día, no solo a decírtelo." },

  { dia: 22, tipo: "vale", titulo: "Un abrazo largo",
    texto: "De los que duran más de lo normal. Canjeable en cualquier momento y sin dar explicaciones." },

  { dia: 23, tipo: "frase", titulo: "Mañana es Nochebuena",
    texto: "Mañana se abre la última casilla.\n\nGracias por haber abierto esto conmigo cada día. Para mí no ha sido un calendario, ha sido una forma de decirte todo lo que llevo dentro." },

  { dia: 24, tipo: "carta", titulo: "Para ti, mi amor",
    texto: "Mi amor:\n\nLlevo días pensando cómo escribir esto, y he llegado a la conclusión de que no tiene que ser perfecto. Tiene que ser sincero.\n\nSé que no siempre he estado a la altura. Que he sido bruto cuando tenía que ser cariñoso, que he dejado que cosas de fuera, como lo de mis padres, nos afectaran más de lo que debían, y que se me han pasado detalles que para ti eran importantes.\n\nNo te escribo para que me perdones de golpe. Te escribo para decirte que lo veo y que estoy trabajando en ello: en cómo te hablo, en cómo te trato, en cómo te cuido. No porque me lo pidas, sino porque te lo mereces y porque quiero ser alguien que te haga bien.\n\nHemos tenido días buenos y días malos, momentos en los que levantábamos cabeza y otros en los que no. Pero en todos ellos he tenido claro que quiero estar contigo.\n\nTodas las promesas de este calendario son de verdad. Guárdalas, y si algún día ves que no las cumplo, enséñamelas.\n\nTe quiero, y quiero quererte cada día mejor.\n\nFeliz Nochebuena." },

  // Solo aparece el 25 de diciembre: 15 meses juntos
  { dia: 25, tipo: "frase", titulo: "15 meses",
    texto: "Hoy hace 15 meses del 25 de septiembre. 456 días contigo.\n\nFeliz Navidad y feliz mesiversario, mi amor. 🧡\n\nNuestro corazón siempre ha sido naranja, y así va a seguir.\n\nY a ver si para el próximo ya tenemos canción.",
    invitacion: {
      cuando: "Sábado 26 de diciembre · 21:00",
      direccion: "Calle Portillo, 56 · Jódar (Jaén)",
      mapa: "Calle Portillo 56, 23500 Jódar, Jaén",
      inicio: "2026-12-26T21:00:00+01:00",
      fotos: ["fotos/dia10.jpg", "fotos/dia15.jpg", "fotos/dia20.jpg"],
      respuesta: "¡Sí! El sábado a las 21:00 estoy en la calle Portillo 🧡"
    } }
];

/* =========================================================
   SOBRES "ÁBRELO CUANDO..." 🧡
   Se pueden abrir siempre, todas las veces que quiera.
   Cambia los textos o añade más sobres si quieres.
   ========================================================= */
const ABRIR_CUANDO = [
  { cuando: "estés triste", icono: "🌧️",
    texto: "Mi amor, ojalá pudiera estar ahí ahora mismo para abrazarte.\n\nNo hace falta que estés bien todo el rato. Llámame, escríbeme o simplemente dime «estoy triste» y voy. No tienes que explicarme nada.\n\nY recuerda que los días malos también se acaban. 🧡" },
  { cuando: "me eches de menos", icono: "🌙",
    texto: "Yo también te echo de menos. Seguramente ahora mismo, mientras lees esto.\n\nMira la foto que más te guste de nosotros y piensa que la próxima vez que nos veamos te voy a dar un abrazo de los largos. Ya sabes que tienes un vale para eso. 🧡" },
  { cuando: "estemos enfadados", icono: "⛈️",
    texto: "Si estás leyendo esto, seguramente estemos enfadados. Puede que incluso sea culpa mía.\n\nQuiero que sepas una cosa: aunque estemos discutiendo, no dejo de quererte ni un segundo. Un enfado no cambia lo que siento.\n\nDame un rato, que voy a volver a hablarlo con calma. Me lo prometí y te lo prometí. 🧡" },
  { cuando: "no puedas dormir", icono: "✨",
    texto: "Cierra los ojos y piensa en un plan bonito que tengamos pendiente: un paseo sin prisa, una peli con manta, una cena sin móviles.\n\nYa los tienes todos en vales. Solo queda elegir cuál hacemos primero.\n\nDescansa, mi amor. Mañana te escribo nada más despertarme. 🧡" },
  { cuando: "dudes de ti", icono: "🎓",
    texto: "Te has sacado un doble grado en Derecho y ADE. Eso no lo hace cualquiera.\n\nEres lista, constante y mucho más fuerte de lo que te crees. Cuando a ti te cueste verlo, ya lo veo yo por los dos. Estoy muy orgulloso de ti. 🧡" },
  { cuando: "necesites reírte", icono: "😂",
    texto: "Piensa en la cara que pongo cuando intento hacerme el serio y no me sale.\n\nO mejor: mándame un audio diciendo «hazme reír» y te prometo que lo intento, aunque haga el ridículo. Por ti lo hago encantado. 🧡" }
];
