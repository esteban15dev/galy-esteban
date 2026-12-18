// ============================================================================
// CONFIGURACIÓN Y CONTENIDO PERSONALIZADO — GALY & ESTEBAN
// Edita este archivo para cambiar textos, fotos, videos, música o cupones.
// ============================================================================

const CONFIG = {
  recipientName: "Galy",
  senderName: "Esteban",
  occasionTitle: "Feliz Cumpleaños, Mi Vida",
  targetDateISO: "2027-01-20T00:00:00", // 20 de enero de 2027
  musicPath: "assets/musica/cancion.mp3", // Coloca aquí tu MP3 cuando lo tengas
  previewPin: "20067", // Clave secreta para acceder al regalo antes del 20 de enero
};

const LETTER_DATA = {
  envelopeTo: "Para: Galy 💌",
  envelopeFrom: "De: Esteban ✨",
  title: "Feliz Cumpleaños, Mi Galy",
  paragraphs: [
    "Mi amada Galy,",
    "Hoy es 20 de enero y el universo entero celebra el día en que llegaste a este mundo, pero yo celebro aún más la suerte inmensa de tenerte en mi vida.",
    "Quise crear este pequeño rincón en nuestra propia galaxia para recordarte todo lo que significas para mí. Cada estrella, cada palabra y cada promesa aquí guardada lleva un pedacito de lo mucho que te amo.",
    "Gracias por tu sonrisa que ilumina mis días grises, por tu ternura, por tu paciencia y por hacer que cada momento a tu lado se sienta como un hogar.",
    "En este nuevo año de vida te deseo salud infinita, sueños cumplidos, risas que nunca se apaguen y que me permitas seguir caminando de tu mano en cada capítulo que venga.",
    "Feliz cumpleaños, mi amor. Hoy, mañana y siempre, eres mi persona favorita."
  ],
  signature: "Con todo mi amor, Esteban ❤️"
};

// 101 Razones por las que te amo (puedes editar cualquiera)
const REASONS_101 = [
  "Por tu sonrisa hermosa, que cada vez que la veo me ilumina la vida.",
  "Por tu voz tan linda; escucharte hablar de cualquier cosa me llena de paz y tranquilidad.",
  "Por tus manos, porque cada vez que me tocan se me llena el cuerpo de amor.",
  "Por tus ojos, que me miran con un cariño que se siente en el alma.",
  "Por tus labios, que siempre miro con unas ganas enormes.",
  "Por tus cachetes tan bonitos que de verdad provocan morderlos.",
  "Por cuando cruzamos miradas y arrugamos la cara para mirarnos feo sin poder aguantar la risa.",
  "Porque siempre me escuchas y estás ahí para mí, sin importar qué.",
  "Porque te preocupas por mí hasta por lo más mínimo y estás pendiente de mi salud.",
  "Porque dicen que inconscientemente uno busca a alguien parecido a su mamá... bueno, tú me regañas igualito.",
  "Por las veces que simplemente escuchas mis tonterías, aunque te esté contando la cosa más absurda del mundo.",
  "Por cada rulito de tu cabello.",
  "Porque cuando vamos a un restaurante me llamas a sentarme a tu lado en vez de al frente.",
  "Por cuando me muerdes los hombros de la nada.",
  "Por tus arranques de darme muchos besitos, que me dejan completamente embobado.",
  "Por cuando vas y te pones como un monito.",
  "Porque cada vez que te arreglas siempre me mandas fotos.",
  "Por saber que cuando algo te emociona mucho, lo primero que haces es abrir mi chat para contarme.",
  "Por haberme dado cuenta de que mi felicidad es la tuya y la tuya es la mía: cuando te veo feliz, yo soy feliz contigo.",
  "Por cuando te haces la desmayada para ver qué hago y yo aprovecho para robarte un beso.",
  "Por cuando ambos nos ponemos de acuerdo para inventar y hacer cualquier locura.",
  "Por mayo de 2023, el día que tomé la mejor decisión de mi vida: la decisión de amarte hasta el día de hoy.",
  "Por cómo me recibes en tu casa siempre con un abrazo largo y muchísimos besos.",
  "Porque siempre admites tus errores y estás dispuesta a mejorar.",
  "Porque eres una estudiante excelente y, a pesar de todas las dificultades, jamás te rindes.",
  "Por el corazón tan bueno que tienes detrás de esa cara de odiosa.",
  "Por abril de 2020: una razón para amarte es demostrarle a quien te mira desde el cielo —a tu 'abuelito (si tú me dices yo te digo)'— lo orgulloso que está de su cachetona y de lo que hemos construido. Ojalá hubiera podido conocerlo (seguro me agarraba para loco), pero estoy seguro de que te ama con locura y está orgulloso de la mujer en la que te has convertido. Me llena de orgullo tenerte a mi lado, mi querida Galy.",
  "Por cuando me tocas el bíceps con todo el descaro del mundo.",
  "Porque si te llamo por tu nombre o un diminutivo, me haces drama hasta que te diga 'amor', 'mi vida' o algún apodo de pareja.",
  "Porque a pesar de todo lo malo y de los días en que discutimos, nunca dejas de estar conmigo, apoyándome y cuidándome.",
  "Por ser fisioterapeuta, con tanta pasión y ganas de seguir aprendiendo.",
  "Porque... estemm, ¿ya mencioné que mi novia es fisioterapeuta? La mejor fisio de todas.",
  "Por cuando nos usamos de pesas el uno al otro para hacer curl de bíceps y flexiones.",
  "Porque siempre me apoyas para cumplir mis metas.",
  "Porque entiendes y respetas que priorice mis estudios, teniendo esa madurez de poner primero el crecimiento y luego la relación, aun siendo jóvenes.",
  "Porque me dices que estás orgullosa de mí y que soy el mejor ingeniero del mundo.",
  "Por cuando compraste sin querer un mouse dañado, les dijiste a todos que seguro yo lo reparaba, no dudaste ni un segundo y al final pude arreglarlo. Gracias por creer tanto en mí.",
  "Por cuando te estoy haciendo cariño en la cabeza, paro, te quejas y me agarras la mano para volver a ponerla ahí.",
  "Porque eres una niña de su casa con valores muy firmes, algo que valoro muchísimo.",
  "Porque eres única en medio de tanta gente que normaliza la falta de lealtad, destacando por valorarme y cuidarme siempre.",
  "Por cuando me dices que te hace muy feliz escucharme hablar de las cosas que me gustan.",
  "Por cuando me dices que soy lo más preciado que tienes.",
  "Por saber que cada vez que me siento mal puedo contar contigo.",
  "Por los besitos llenos de amor que me das por toda la cara.",
  "Por cuando me hablas como una chiquita.",
  "Por cuando entramos a una tienda y pareces una niña chiquita diciéndome 'mira esto' y 'mira aquello'.",
  "Porque siempre te emocionas más por mi cumpleaños que yo mismo.",
  "Por tu cuerpo tan lindo y tu figura tan preciosa.",
  "Por cuando pegas tu cara a la mía y te pones a hacer como un gatito.",
  "Por cuando pegas tu frente a la mía y me quedas mirando a los ojos.",
  "Por cuando me agarras la cara con las dos manos y me aplastas los cachetes.",
  "Por cuando entrelazamos los dedos y te quedas jugando con los míos.",
  "Por cuando estás haciendo drama, pero se te hace imposible rechazarme un besito y terminas cediendo.",
  "Porque todos los días me das los buenos días y las buenas noches.",
  "Por cuando a veces te quedas embobada mirándome la cara.",
  "Porque nos volvemos un chicle inseparable cada vez que coincidimos en un mismo lugar.",
  "Por cuando me preguntas '¿Si te doy un beso me lo devuelves?'... ya sabemos cuál es la única respuesta correcta.",
  "Por demostrarme lealtad y un amor genuino todos los días.",
  "Porque, simplemente, me enamoro de ti cada día más.",
  "Por el olor de tu cuerpo, que me inspira paz y tranquilidad.",
  "Por cuando te ríes de mis chistes con esa sonrisa tan linda.",
  "Por todo lo que hemos crecido juntos.",
  "Por haber completado un curso de inglés completo y yo poder verte recibiendo los diplomas.",
  "Por aquella vez que llegué a tu casa de sorpresa, estabas dormida y recién llegada de la universidad, y apenas me viste soltaste una sonrisa de oreja a oreja.",
  "Por las veces que agarras mi celular nada más para poner las fotos que tú me mandas en favoritos o mandarte fotos mías que no te pasé.",
  "Por todos los besos que terminan en una sonrisa.",
  "Por la paz que siento cuando me abrazas SIX SEVEEEN AJAJJAJAJAAAJ.",
  "Porque me haces querer ser una mejor persona cada día.",
  "Porque eres mi mejor amiga y el amor de mi vida al mismo tiempo.",
  "Por tu paciencia cuando me pongo odioso.",
  "Por aceptarme tal y como soy, con virtudes y defectos.",
  "Por la forma en que me apoyas en mis días difíciles.",
  "Por enseñarme a amar y a demostrar mi amor.",
  "Por enseñarme a decir 'te amo'.",
  "Porque me haces sentir amado todos los días.",
  "Por cada vez que terminábamos una visita, llegábamos a nuestras casas y nos decíamos que ya nos extrañábamos.",
  "Por los ánimos que me das incluso cuando dudo de mí.",
  "Porque respetas mis espacios y valoras nuestro tiempo juntos.",
  "Por las conversaciones eternas hasta tarde que nunca aburren.",
  "Porque eres mi refugio cuando el mundo pesa demasiado.",
  "Porque me haces sentir el hombre más afortunado del universo.",
  "Porque confías en mí y en lo que estamos construyendo.",
  "Por cada 'cuídate' y 'avísame cuando llegues'.",
  "Por la manera en que me miras cuando crees que no me doy cuenta.",
  "Por cada meta que sé que vamos a cumplir lado a lado.",
  "Por las veces que me has hecho reír.",
  "Porque haces que el futuro me emocione en lugar de asustarme.",
  "Por jugar abrazados toda la tarde.",
  "Porque eres mi estrella guía en cualquier oscuridad.",
  "Por cada sacrificio que haces para verme feliz.",
  "Por todos los meses que ahorras para darme un regalo.",
  "Por tu capacidad de transformar un día malo en uno bueno.",
  "Porque eres irremplazable en mi vida.",
  "Porque estar contigo es mi plan favorito.",
  "Porque cada latido de mi corazón lleva tu nombre.",
  "Porque eres el regalo más bonito que me dio la vida.",
  "Porque no imagino una vida sin ti.",
  "Por una historia que quiero construir junto a ti.",
  "Por ser la única persona que me hace sentir tanta paz y tanta emoción a la vez.",
  "Porque cada vez que nos vamos a ver nos emocionamos como si fuera la primera vez.",
  "Porque sencillamente eres tú, mi Galy, y te amo con todo mi ser; eres el amor de mi vida."
];

// 101 Promesas para ti (puedes editar cualquiera)
const PROMISES_101 = [
  "Prometo amarte con sinceridad en los días buenos y en los difíciles.",
  "Prometo escuchar siempre lo que sientes sin minimizar tus emociones.",
  "Prometo celebrar cada uno de tus triunfos con orgullo.",
  "Prometo ser tu apoyo incondicional cuando sientas que no puedes más.",
  "Prometo cuidarte y respetar tu corazón todos los días.",
  "Prometo nunca irme a dormir sin recordarte cuánto te amo.",
  "Prometo seguir conquistándote como el primer día.",
  "Prometo respetar tus sueños y ayudarte a alcanzarlos.",
  "Prometo ser honesto contigo siempre, incluso cuando sea difícil.",
  "Prometo darte abrazos largos siempre que el mundo se ponga pesado.",
  "Prometo aprender de nuestros errores para crecer juntos.",
  "Prometo no soltar tu mano en medio de ninguna tormenta.",
  "Prometo valorar cada detalle, cada tiempo y cada esfuerzo tuyo.",
  "Prometo hacerte reír incluso en los días más grises.",
  "Prometo ser tu mejor amigo, tu cómplice y tu compañero.",
  "Prometo recordar siempre por qué nos elegimos.",
  "Prometo tener paciencia y hablar siempre desde el cariño.",
  "Prometo proteger nuestra paz y nuestra relación.",
  "Prometo seguir creando recuerdos inolvidables a tu lado.",
  "Prometo darte tu espacio cuando lo necesites y mi presencia cuando me busques.",
  "Prometo nunca dar por sentado tu amor ni tu compañía.",
  "Prometo sorprenderte con pequeños detalles sin esperar una fecha especial.",
  "Prometo cuidar nuestras palabras incluso en momentos de enojo.",
  "Prometo construir un futuro lleno de metas compartidas.",
  "Prometo mirarte siempre con admiración y ternura.",
  "Prometo estar ahí para secar tus lágrimas y convertirlas en sonrisas.",
  "Prometo apoyarte en cada locura bonita que se te ocurra.",
  "Prometo ser leal a ti, a nosotros y a lo que sentimos.",
  "Prometo bailar contigo aunque no haya música.",
  "Prometo escucharte con atención, dejando el celular a un lado.",
  "Prometo recordarte lo valiosa y capaz que eres cuando dudes de ti.",
  "Prometo no dejar que la rutina apague nuestra magia.",
  "Prometo celebrar tus cumpleaños haciéndote sentir la más especial.",
  "Prometo viajar contigo a todos esos lugares que soñamos conocer.",
  "Prometo ser refugio, nunca tormenta.",
  "Prometo perdonar con el corazón limpio y no guardar rencores.",
  "Prometo esforzarme cada día por ser un mejor hombre para ti.",
  "Prometo cuidar tu salud física y emocional como un tesoro.",
  "Prometo mandarte mensajes lindos solo para alegrarte el día.",
  "Prometo tomarte fotos cuando estés distraída para guardar tu belleza.",
  "Prometo jamás compararte con nadie, porque para mí eres única.",
  "Prometo ser tu fan número uno en todo lo que emprendas.",
  "Prometo compartir contigo mis miedos y mis alegrías con transparencia.",
  "Prometo hacer tiempo para nosotros sin importar lo ocupado que esté.",
  "Prometo besarte la frente para recordarte que estás segura conmigo.",
  "Prometo respetar a tu familia y a las personas que amas.",
  "Prometo aprender a cocinar tus platos favoritos para consentirte.",
  "Prometo acompañarte en tus noches de desvelo si alguna vez no puedes dormir.",
  "Prometo defender nuestro amor con hechos y no solo con palabras.",
  "Prometo mantener viva la ilusión y la ternura.",
  "Prometo reírme contigo de nuestras tonterías hasta viejitos.",
  "Prometo ser paciente mientras ambos seguimos aprendiendo de la vida.",
  "Prometo no rendirme fácil ante los obstáculos.",
  "Prometo agradecerte siempre por todo lo que haces por nosotros.",
  "Prometo decirte 'te amo' mirándote a los ojos.",
  "Prometo ser un hogar cálido al que siempre quieras volver.",
  "Prometo cuidar cada secreto que me confíes.",
  "Prometo animarte a cuidar de ti misma y descansar cuando lo necesites.",
  "Prometo celebrar tus pequeños logros tanto como los grandes.",
  "Prometo no dejar de escribirte cartas y dedicarte canciones.",
  "Prometo abrazarte por la espalda cuando menos te lo esperes.",
  "Prometo caminar a tu ritmo, ni adelante ni atrás, sino a tu lado.",
  "Prometo respetar tus decisiones y aconsejarte con amor.",
  "Prometo buscar soluciones contigo en lugar de culpables.",
  "Prometo ser constante en mi cariño, no solo al principio.",
  "Prometo recordar tus gustos y tus cosas favoritas siempre.",
  "Prometo hacer que cada aniversario sea un motivo de alegría.",
  "Prometo no ocultar lo que siento y comunicarme con claridad.",
  "Prometo valorar tu tiempo y llegar con ganas de disfrutar cada minuto.",
  "Prometo darte tranquilidad y nunca jugar con tus sentimientos.",
  "Prometo proteger tu sonrisa como mi bien más preciado.",
  "Prometo apoyarte si alguna vez quieres cambiar de rumbo.",
  "Prometo ser tu compañero de películas, series y tardes de lluvia.",
  "Prometo sostenerte cuando el cansancio te gane.",
  "Prometo recordarte lo hermosa que eres todos los días.",
  "Prometo construir confianza sólida con cada acción mía.",
  "Prometo no dejar que el orgullo valga más que tú.",
  "Prometo compartir mis sueños contigo y hacerte parte de ellos.",
  "Prometo cuidarte cuando estés enferma y consentirte mucho.",
  "Prometo ser sincero con mis promesas y cumplir lo que digo.",
  "Prometo que nunca te faltará un abrazo sincero mío.",
  "Prometo disfrutar cada etapa de nuestras vidas juntos.",
  "Prometo escuchar tu música favorita y cantar contigo aunque desafine.",
  "Prometo cuidar los recuerdos que estamos formando hoy.",
  "Prometo ser luz en tus días oscuros.",
  "Prometo darte siempre mi mejor versión y seguir mejorando.",
  "Prometo respetar tus silencios y acompañarte en ellos.",
  "Prometo hacerte sentir amada, elegida y suficiente.",
  "Prometo no olvidarme de los pequeños gestos románticos.",
  "Prometo celebrar nuestra historia cada día que pase.",
  "Prometo cuidar tu corazón como si fuera el mío.",
  "Prometo estar presente de mente y corazón cuando estemos juntos.",
  "Prometo construir una vida llena de paz, risas y amor contigo.",
  "Prometo elegirte en cada situación difícil.",
  "Prometo mirar hacia el futuro contigo con esperanza y emoción.",
  "Prometo ser tu puerto seguro pase lo que pase.",
  "Prometo amarte sin medidas ni condiciones.",
  "Prometo agradecerle a la vida por cruzar nuestros caminos.",
  "Prometo seguir escribiendo nuestra historia página por página.",
  "Prometo quererte hoy más que ayer y menos que mañana.",
  "Prometo amarte fiel y eternamente, mi Galy hermosa."
];

// Cupones semanales (se muestra una alerta automática cada semana)
const COUPONS_WEEKLY = [
  {
    id: "cup-1",
    title: "Canjea esto por una cita romántica",
    description: "Tú eliges el lugar, la hora y el plan. Yo me encargo de todo lo demás.",
    emoji: "🌹",
    tag: "Cita Especial"
  },
  {
    id: "cup-2",
    title: "Canjea esto por una noche de películas",
    description: "Maratón de tus películas favoritas con snacks, mantita y abrazos ilimitados.",
    emoji: "🎬",
    tag: "Plan Cozy"
  },
  {
    id: "cup-3",
    title: "Canjea esto por tu comida o postre favorito",
    description: "Antojo concedido al instante: pide lo que quieras y vamos por ello.",
    emoji: "🍰",
    tag: "Antojo"
  },
  {
    id: "cup-4",
    title: "Canjea esto por un masaje relajante",
    description: "30 minutos (o más) de masaje en espalda, hombros y manos para quitarte el estrés.",
    emoji: "💆‍♀️",
    tag: "Relajación"
  },
  {
    id: "cup-5",
    title: "Canjea esto por un paseo sorpresa",
    description: "Prepara tu mejor outfit porque salimos a pasear y tomar fotos bonitas.",
    emoji: "📸",
    tag: "Aventura"
  },
  {
    id: "cup-6",
    title: "Canjea esto por un desayuno en la cama",
    description: "Despierta sin preocupaciones, yo preparo todo rico para consentirte.",
    emoji: "🥐",
    tag: "Mañana Linda"
  },
  {
    id: "cup-7",
    title: "Canjea esto por un día donde tú mandas",
    description: "Hoy se hace exactamente lo que tú quieras, sin excusas ni objeciones.",
    emoji: "👑",
    tag: "Reina del Día"
  },
  {
    id: "cup-8",
    title: "Canjea esto por un ramo de flores",
    description: "Porque sí, porque te lo mereces y porque me encanta verte sonreír.",
    emoji: "💐",
    tag: "Detalle"
  }
];

// Generador de tarjetas visuales de ejemplo para la galería (mientras agregas tus fotos/videos reales)
function makePlaceholderArt(title, subtitle, c1, c2, icon) {
  const svg = `
    <svg xmlns="http://www.w3.org/2000/svg" width="600" height="720" viewBox="0 0 600 720">
      <defs>
        <linearGradient id="g" x1="0%" y1="0%" x2="100%" y2="100%">
          <stop offset="0%" stop-color="${c1}"/>
          <stop offset="100%" stop-color="${c2}"/>
        </linearGradient>
      </defs>
      <rect width="600" height="720" fill="url(#g)"/>
      <circle cx="480" cy="120" r="90" fill="rgba(255,255,255,0.08)"/>
      <circle cx="110" cy="590" r="130" fill="rgba(255,255,255,0.06)"/>
      <text x="300" y="310" font-size="110" text-anchor="middle" dominant-baseline="middle">${icon}</text>
      <text x="300" y="430" font-family="Georgia, serif" font-size="30" fill="#ffffff" text-anchor="middle" font-weight="bold">${title}</text>
      <text x="300" y="475" font-family="sans-serif" font-size="20" fill="rgba(255,255,255,0.82)" text-anchor="middle">${subtitle}</text>
      <text x="300" y="650" font-family="sans-serif" font-size="16" fill="rgba(255,255,255,0.55)" text-anchor="middle">Foto de ejemplo — Reemplázala en js/data.js</text>
    </svg>
  `.trim();
  return "data:image/svg+xml;charset=utf-8," + encodeURIComponent(svg);
}

const GALLERY_ITEMS = [
  {
    type: "photo",
    src: "assets/fotos/01-caminando-graduacion-parque-maradona.jpeg",
    caption: "Caminando juntos con nuestra camisa de graduación del liceo en el Parque de Maradona. Desde esos días ya sabía que quería seguir caminando a tu lado.",
    date: "Parque de Maradona • Puerto Cabello"
  },
  {
    type: "photo",
    src: "assets/fotos/02-abrazo-ultimo-dia-liceo.jpeg",
    caption: "Nuestro último día de clases en el liceo, vistiendo por última vez esa camisa y despidiendo una etapa con un abrazo que lo decía todo.",
    date: "Último día de liceo"
  },
  {
    type: "photo",
    src: "assets/fotos/03-primer-viaje-la-cienaga.jpeg",
    caption: "Nuestro primer viaje juntos, compartiendo con tu familia en La Ciénaga. Entre sol, playa y sonrisas empezó una de las mejores aventuras de mi vida.",
    date: "La Ciénaga • Primer viaje juntos"
  },
  {
    type: "photo",
    src: "assets/fotos/04-espejo-sonrisa-favorita.jpeg",
    caption: "Guardé esta foto en el espejo porque me encanta cómo te ves sonriendo así, tan feliz y tan nuestra.",
    date: "Recuerdo #4"
  },
  {
    type: "photo",
    src: "assets/fotos/05-antes-de-los-15-de-maria.jpeg",
    caption: "Justo antes de salir para los 15 años de mi prima María, combinados de negro y listos para disfrutar otra noche especial juntos.",
    date: "15 años de María"
  },
  {
    type: "photo",
    src: "assets/fotos/06-imitando-tu-gesto-entre-risas.jpeg",
    caption: "Imitando el gesto que haces cuando intento tomarte una foto descuidada: te dije 'mira, voy a hacer como tú' y no pudiste aguantar la risa.",
    date: "Risas espontáneas"
  },
  {
    type: "photo",
    src: "assets/fotos/07-abrazote-en-el-espejo.jpeg",
    caption: "Un abrazote de esos que no quieren soltar, con besito en el cachete incluido.",
    date: "Abrazote ❤️"
  },
  {
    type: "photo",
    src: "assets/fotos/08-sueter-mitad-robado-mitad-regalado.jpeg",
    caption: "Con el suéter mitad robado, mitad regalado: primero te lo llevabas sin permiso en el liceo y al final ya era oficialmente tuyo.",
    date: "Suéter robado / regalado"
  },
  {
    type: "photo",
    src: "assets/fotos/09-tarde-de-piscina.jpeg",
    caption: "Una tarde de piscina llena de sol, agua y esa carita tuya haciendo muecas que tanto me encanta.",
    date: "Tarde de piscina"
  },
  {
    type: "photo",
    src: "assets/fotos/10-cara-de-loco-y-tu-tranquila.jpeg",
    caption: "Yo saliendo con cara de loco y tú tan tranquila y linda a mi lado... el contraste perfecto.",
    date: "Nuestra dinámica"
  },
  {
    type: "photo",
    src: "assets/fotos/11-sueter-y-camisa-cr7.jpeg",
    caption: "Tú con el suéter medio robado, medio regalado y yo estrenando la camisa del Al-Nassr con el dorsal de CR7 que me regalaste. ¡Siuuu!",
    date: "Regalos mutuos ⚽"
  },
  {
    type: "photo",
    src: "assets/fotos/12-nuestro-zorrito-liam.jpeg",
    caption: "Nuestro zorrito virtual Liam, que siempre pasaba hambre porque se me olvidaba darle comida.",
    date: "Liam 🦊"
  },
  {
    type: "photo",
    src: "assets/fotos/13-escapada-por-helado-en-la-playa.jpeg",
    caption: "En una salida a la playa con tu familia, cuando nos escapamos un momentico solo nosotros dos para ir a comprar un helado.",
    date: "Escapada por helado 🍦"
  },
  {
    type: "photo",
    src: "assets/fotos/14-primera-visita-a-mi-casa.jpeg",
    caption: "La primera vez que me visitaste en mi casa, acurrucados y tú con esa carita consentida que me derrite.",
    date: "Tu primera visita"
  },
  {
    type: "photo",
    src: "assets/fotos/15-guerra-de-crema-de-torta.jpeg",
    caption: "Nos dieron torta, me manchaste la nariz con crema, te la devolví... y terminamos así, llenos de crema y risas.",
    date: "Guerra de torta 🍰"
  },
  {
    type: "photo",
    src: "assets/fotos/16-cumpleanos-18-con-mi-abuela.jpeg",
    caption: "Celebrando mis 18 años junto a ti y mi abuela, rodeado de las personas que más quiero.",
    date: "Mis 18 años 🎂"
  },
  {
    type: "photo",
    src: "assets/fotos/17-cumpleanos-19-de-galy.jpeg",
    caption: "Celebrando tus 19 años, con tu corona de princesa y esa sonrisa que ilumina cualquier fiesta.",
    date: "Tus 19 años 👑"
  },
  {
    type: "photo",
    src: "assets/fotos/18-siempre-como-chicles.jpeg",
    caption: "Siempre como chicles, pegaditos el uno al otro en cualquier lugar.",
    date: "Siempre como chicles ❤️"
  },
  {
    type: "photo",
    src: "assets/fotos/19-descansando-en-el-malecon.jpeg",
    caption: "Descansando un rato en el Malecón, disfrutando de la brisa y de estar juntos.",
    date: "El Malecón"
  },
  {
    type: "photo",
    src: "assets/fotos/20-la-mejor-fisio-uniforme.jpeg",
    caption: "Con tu uniforme de fisioterapia, demostrando esa pasión y entrega que tanto admiro. La mejor fisio de todas.",
    date: "Mi fisioterapeuta favorita"
  },
  {
    type: "photo",
    src: "assets/fotos/21-galy-vagueando-despues-de-clase.jpeg",
    caption: "Galy vagueando después de una clase en la universidad, con esa sonrisita tierna hasta cuando está cansada.",
    date: "Después de clase"
  },
  {
    type: "photo",
    src: "assets/fotos/22-en-arturos-vestidos-iguales.jpeg",
    caption: "En Arturo's, el día que por pura casualidad llegamos vestidos iguales de negro. Hasta sin ponernos de acuerdo combinamos.",
    date: "En Arturo's 🍗"
  },
  {
    type: "photo",
    src: "assets/fotos/23-15-anos-prima-gabriela.jpeg",
    caption: "Elegantes y combinados de negro en los 15 años de tu prima Gabriela, disfrutando la fiesta juntos.",
    date: "15 años de Gabriela"
  },
  {
    type: "photo",
    src: "assets/fotos/24-espejo-antes-15-gabriela.jpeg",
    caption: "Justo antes de salir para los 15 de tu prima, con tu sonrisa radiante frente al espejo que me encanta.",
    date: "Antes de la fiesta ✨"
  },
  {
    type: "photo",
    src: "assets/fotos/25-jugando-con-su-sobrino-ian.jpeg",
    caption: "Una tarde tranquila jugando con tu sobrino Ian, compartiendo momentos en familia que se sienten como hogar.",
    date: "Jugando con Ian"
  },
  {
    type: "photo",
    src: "assets/fotos/26-el-oso-rojo-que-te-regale.jpeg",
    caption: "Con el oso rojo que te regalé, aunque siempre te fastidie diciendo que el oso es feo (tú sabes que igual lo amas).",
    date: "El oso rojo 🧸"
  },
  {
    type: "photo",
    src: "assets/fotos/27-modo-fisio-concentracion-total.jpeg",
    caption: "MODO FISIO ACTIVADO: concentración total en clase (o recargando energía zen para seguir aprendiendo).",
    date: "Modo Fisio Zen 🧘‍♀️"
  },
  {
    type: "photo",
    src: "assets/fotos/28-ano-nuevo-31-de-diciembre.jpeg",
    caption: "Despidiendo el año juntos un 31 de diciembre, combinados de blanco y negro y listos para recibir otro año de tu mano.",
    date: "31 de Diciembre ✨"
  },
  {
    type: "photo",
    src: "assets/fotos/29-noche-en-el-malecon-playa.jpeg",
    caption: "Una noche en el Malecón cerca de la playa, caminando juntos bajo el cielo oscuro y disfrutando la brisa del mar.",
    date: "Noche en el Malecón 🌊"
  },
  {
    type: "photo",
    src: "assets/fotos/30-peinado-hermoso-con-uniforme.jpeg",
    caption: "Después de insistirte tanto para que te hicieras ese peinado, al fin accediste... y te quedó así de hermoso.",
    date: "Tu peinado hermoso ✨"
  },
  {
    type: "photo",
    src: "assets/fotos/31-tarde-de-juegos-en-familia.jpeg",
    caption: "Una tarde de juegos compartiendo con tu hermano y tu cuñada, entre risas y buena compañía.",
    date: "Tarde de juegos 🎲"
  },
  {
    type: "photo",
    src: "assets/fotos/32-rulitos-pelo-natural.jpeg",
    caption: "Tus rulitos hermosos, cuando por fin terminaste tu transición al cabello natural y se te enruló por completo.",
    date: "Rulitos naturales ✨"
  },
  {
    type: "photo",
    src: "assets/fotos/33-cita-por-helados.jpeg",
    caption: "Una cita dulce yendo a comer helados juntos, sonriendo pegaditos como siempre.",
    date: "Cita de helados 🍨"
  },
  {
    type: "photo",
    src: "assets/fotos/34-galletas-hechas-por-ti.jpeg",
    caption: "Disfrutando las galletas que preparaste especialmente para mí, con ese sabor a cariño que solo tú sabes dar.",
    date: "Tus galletas 🍪"
  },
  {
    type: "photo",
    src: "assets/fotos/35-salida-por-brownie-helado.jpeg",
    caption: "Llevabas tiempo diciéndome que querías brownie con helado, y por fin tuvimos la salida para cumplirte el antojo.",
    date: "Brownie con helado 🍫"
  },
  {
    type: "photo",
    src: "assets/fotos/36-haciendo-un-mandado-juntos.jpeg",
    caption: "Hasta haciendo un simple mandado juntos, cualquier caminata se vuelve un buen recuerdo contigo.",
    date: "Haciendo un mandado"
  },
  {
    type: "photo",
    src: "assets/fotos/37-mi-cumpleanos-17-el-primero-juntos.jpeg",
    caption: "En mis 17 años, el primer cumpleaños mío que celebramos juntos (aunque te taparas la cara en la foto).",
    date: "Mis 17 años 🎂"
  },
  {
    type: "photo",
    src: "assets/fotos/38-primera-vez-en-tu-casa.jpeg",
    caption: "La primera vez que fui a tu casa, incluso antes de ser novios. Aquí ya empezaba a escribirse nuestra historia.",
    date: "Antes de ser novios 💫"
  },
  {
    type: "photo",
    src: "assets/fotos/39-primeros-meses-chat-mi-pajua.jpeg",
    caption: "De nuestros primeros meses, cuando todavía actuábamos como amigos pero con matices románticos (prueba fiel: cómo te tenía agregada en WhatsApp).",
    date: "Primeros meses 💬"
  },
  {
    type: "photo",
    src: "assets/fotos/40-mi-novia-si-es-hermosa-naguara.jpeg",
    caption: "Mi novia sí es hermosa, náguará. Cada vez que te arreglas me dejas sin palabras.",
    date: "Hermosa ✨"
  },
  {
    type: "photo",
    src: "assets/fotos/41-barquillas-ponta-do-sol.jpeg",
    caption: "Comiendo barquillas en Ponta do Sol, disfrutando de algo dulce y de tu sonrisa a mi lado.",
    date: "Ponta do Sol 🍦"
  },
  {
    type: "photo",
    src: "assets/fotos/42-salida-con-mi-familia-pollo.jpeg",
    caption: "Compartiendo una salida con mi mamá, mi hermano y mi papá (que estaba haciendo la cola al fondo), contigo siempre parte de la familia.",
    date: "Salida en familia ❤️"
  },
  {
    type: "photo",
    src: "assets/fotos/43-graduacion-curso-de-ingles.jpeg",
    caption: "En tu graduación del curso de inglés, celebrando otro logro tuyo con tu ramo, tus chocolates y todo mi orgullo por ti.",
    date: "Graduación de inglés 🎓"
  },
  {
    type: "photo",
    src: "assets/fotos/44-galy-bebe-con-su-abuelito.jpeg",
    caption: "Galy de bebé junto a su abuelito. Aunque no tuve la dicha de conocerlo, sé que desde el cielo te mira con un orgullo inmenso por la mujer en la que te has convertido.",
    date: "Con tu abuelito 🕊️",
    featured: true,
    badge: "🕊️ Dedicatoria Especial"
  },
  {
    type: "photo",
    src: "assets/fotos/45-mas-fotos-como-chicles.jpeg",
    caption: "Más fotos como chicles, abrazados en el sofá y sacando la lengua para la cámara.",
    date: "Como chicles ❤️"
  },
  {
    type: "photo",
    src: "assets/fotos/46-cumpleanos-suegro-los-que-mas-te-consienten.jpeg",
    caption: "Foto de los que más te consienten: celebrando el cumpleaños de tu papá entre risas y abrazos.",
    date: "Cumpleaños de tu papá 🎂"
  },
  {
    type: "photo",
    src: "assets/fotos/47-en-memoria-de-yordin.jpeg",
    caption: "Conmemorando con cariño a mi primo Yordin, y agradeciéndote por acompañarme y estar a mi lado en cada momento importante.",
    date: "En memoria de Yordin 🕊️"
  },
  {
    type: "photo",
    src: "assets/fotos/48-estudiando-mientras-me-consentias.jpeg",
    caption: "Estudiando en la laptop mientras me hacías cariño en la cabeza y me consentías. Mi mejor apoyo siempre.",
    date: "Estudiando contigo 💻"
  },
  {
    type: "photo",
    src: "assets/fotos/49-boda-naymir-y-ricardo.jpeg",
    caption: "Bajo las lucecitas en la boda de tu prima Naymir y Ricardo, celebrando el amor y soñando con el nuestro.",
    date: "Boda de Naymir & Ricardo 💍"
  },
  {
    type: "photo",
    src: "assets/fotos/50-los-otros-amores-de-mi-vida.jpeg",
    caption: "Los otros amores de mi vida JAJJAJAAJA (según tú, porque dices que amo más mi consola y mi control... pero sabes que tú siempre vas primero).",
    date: "Mi setup 🎮"
  },
  {
    type: "photo",
    src: "assets/fotos/51-la-mirada-de-los-mil-besitos.jpeg",
    caption: "La mirada de los mil besitos: frente a frente, abrazados y con todo el cariño que nos decimos sin hablar.",
    date: "Mil besitos 😘"
  },
  {
    type: "photo",
    src: "assets/fotos/52-jugando-y-haciendote-carino-en-el-pie.jpeg",
    caption: "Estaba jugando con mi camisa de Esteban 7, me extendiste el pie para tocarme y terminé haciéndote cariño sin soltarte.",
    date: "Jugando y consintiéndote 🎮"
  },
  {
    type: "photo",
    src: "assets/fotos/53-tira-de-fotos-regalo.jpeg",
    caption: "Una tira de recuerdos hermosos que me regalaste, llena de risas, besos y momentos nuestros.",
    date: "Tu regalo especial 🎞️"
  },
  {
    type: "photo",
    src: "assets/fotos/54-mi-cumpleanos-actual.jpeg",
    caption: "Celebrando mis 20 años a tu lado, combinados de blanco frente al arbolito y felices como siempre.",
    date: "Mis 20 años 🎂"
  },
  {
    type: "photo",
    src: "assets/fotos/55-abrazo-cumpleanos-20.jpeg",
    caption: "Otro abrazo enorme celebrando mis 20 años contigo, con esa sonrisa tuya que lo hace todo perfecto.",
    date: "Mis 20 años ❤️"
  }
];

const REASON_SPECIAL_MEDIA = {
  27: {
    src: "assets/fotos/44-galy-bebe-con-su-abuelito.jpeg",
    caption: "Galy de bebé junto a su abuelito 🕊️",
    badge: "🕊️ Desde el cielo"
  }
};

// Estrellas lejanas (Easter eggs conmemorativos en la galaxia 3D)
// Puedes completar aquí la fecha de nacimiento del abuelito o las fotos cuando las tengas.
const MEMORIAL_STARS = [
  {
    id: "star-maria",
    name: "María",
    relation: "Una estrella eterna en el cielo",
    birthDate: "29 de septiembre de 2006",
    deathDate: "3 de octubre de 2019",
    message: "Tu luz rosada sigue brillando suavemente en el universo y en el corazón de quienes te recuerdan con amor.",
    photo: "assets/fotos/estrella-maria.jpeg",
    showPhotoMold: true,
    color: {
      core: "#fff5f9",
      glow: "#f9a8d4", // Rosado suave
      outer: "#f472b6",
      accent: "#fbcfe8",
      border: "rgba(249, 168, 212, 0.55)"
    },
    position: { x: -28, y: 15.0, z: 17 }
  },
  {
    id: "star-abuelito",
    name: "Abuelito",
    relation: "Cuidando desde el cielo a su cachetona",
    birthDate: "", // Agrega aquí su fecha de nacimiento cuando la tengas
    deathDate: "Abril de 2020",
    message: "Siempre presente en su corazón y orgulloso desde el cielo de la mujer tan maravillosa en la que se ha convertido su cachetona.",
    photo: "assets/fotos/44-galy-bebe-con-su-abuelito.jpeg",
    showPhotoMold: true,
    color: {
      core: "#dbeafe",
      glow: "#1e40af", // Azul marino
      outer: "#172554",
      accent: "#60a5fa",
      border: "rgba(37, 99, 235, 0.65)"
    },
    position: { x: 29, y: 19.5, z: -15 }
  },
  {
    id: "star-argenis",
    name: "Tío Argenis",
    relation: "Una luz que nunca se apaga",
    birthDate: "5 de agosto de 1976",
    deathDate: "20 de septiembre de 2017",
    message: "Tu recuerdo vive en cada historia compartida y tu estrella ilumina nuestro cielo para siempre.",
    photo: "assets/fotos/estrella-tio-argenis.jpeg",
    showPhotoMold: true,
    color: {
      core: "#fefce8",
      glow: "#facc15", // Amarillo
      outer: "#ca8a04",
      accent: "#fde047",
      border: "rgba(250, 204, 21, 0.62)"
    },
    position: { x: -6, y: 10.5, z: -33 }
  }
];

// Video especial de ejemplo (cuando tengas un .mp4 real, pon type: "video" y src: "assets/videos/tu-video.mp4")
const SPECIAL_VIDEO = {
  enabled: true,
  src: "", // Ej: "assets/videos/mensaje.mp4"
  title: "Un Momento Para Ti",
  subtitle: "Cuando agregues tu video en assets/videos/, aparecerá aquí para reproducirse.",
  placeholderText: "Video especial pendiente de agregar 🎥 (Esteban & Galy)"
};
