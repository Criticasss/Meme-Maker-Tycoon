import { PublishedMeme } from '../types';

export const AUDIENCES = [
  { id: 'fb', name: 'Abuelas de Facebook', multiplier: 1.1, label: '👵 Abuelas de Facebook' },
  { id: 'tk', name: 'Zillennials con TDAH', multiplier: 1.5, label: '📱 Zillennials de TikTok' },
  { id: 'tw', name: 'Criptobros obsesivos', multiplier: 1.3, label: '🚀 Criptobros de Twitter/X' },
  { id: 'dc', name: 'Niños Rata agresivos', multiplier: 1.6, label: '👾 Niños Rata de Discord' },
  { id: 'rd', name: 'Redditores con superioridad moral', multiplier: 1.2, label: '🤖 Intelectuales de Reddit' },
  { id: 'in', name: 'Tiburones de LinkedIn', multiplier: 1.4, label: '💼 Motivados de LinkedIn' }
];

export const FORMATS = [
  { id: 'gato', name: 'Meme de gato llorando', clickMultiplier: 1.5, label: '🐱 Gato llorando con Photoshop' },
  { id: 'hilo', name: 'Hilo de 63 tweets infumables', clickMultiplier: 1.3, label: '✍️ Hilo insoportable de X' },
  { id: 'video_sh', name: 'TikTok con gameplay de Subway Surfers abajo', clickMultiplier: 1.8, label: '🎮 Split-screen Subway Surfers' },
  { id: 'pastel', name: 'Infografía aesthetic color crema inútil', clickMultiplier: 1.2, label: '📊 Infografía aesthetic inútil' },
  { id: 'pov', name: 'Vídeo con texto "POV eres un helecho"', clickMultiplier: 1.4, label: '🎥 Vídeo "POV" mal usado' },
  { id: 'chad', name: 'Gigachad vs Wojak llorica', clickMultiplier: 1.6, label: '💪 Gigachad contra Wojak llorón' }
];

export const INGREDIENTS = [
  { id: 'skibidi', name: 'Jerga de la generación Alfa (rizz, skibidi)', reputation: -20, boost: 2.0, label: '🚽 Vocabulario Alfa (rizz, skibidi)' },
  { id: 'mentalidad', name: 'Decir que levantarse a las 4am te hace millonario', reputation: -10, boost: 1.5, label: '⏰ Mindset de levantarse a las 4 AM' },
  { id: 'alien', name: 'Vídeo pixelado de un ovni que parece un plato hondo', reputation: 5, boost: 1.2, label: '🛸 OVNI borroso que vibra' },
  { id: 'chipichipi', name: 'Sonido de fondo de Chipi Chipi Chapa Chapa', reputation: 0, boost: 1.7, label: '🎵 Audio Chipi Chipi Chapa Chapa' },
  { id: 'porsche', name: 'Foto delante de un Porsche alquilado por 2 horas', reputation: -15, boost: 1.6, label: '🏎️ Pose frente a coche alquilado' },
  { id: 'nostalgia', name: 'Decir que el pan de antes sí alimentaba', reputation: 15, boost: 1.1, label: '🥖 Nostalgia de "el pan de antes"' }
];

const FUNNY_COMMENTS = [
  '¿Pero esto qué tiene que ver con el precio de los tomates?',
  'Hermano de verdad borra la cuenta.',
  'Ufff no le sé al chipos de verdad.',
  'SÍGUEME PAR VER PIES GRATIS 100% REAL EN MI PERFIL 👀👣',
  'Esto con Franco no pasaba.',
  'Literalmente yo cuando no me tomo la pastilla de la esquizofrenia.',
  'Mi cerebro se ha derretido un 4% más viendo esto.',
  '¿Y el link del Porsche? Es para una tarea.',
  'Al fin alguien lo dice! Comparto en el grupo de la familia.',
  'Seguro esto lo hizo una IA amargada.',
  '¡Se cayó X! Manden memes o me da algo.',
  'Ojo al dato que esto es de intelectuales.',
  'Rizz de la escuela pública, confirmo.',
  'Mentalidad de tiburón de charca, crack, ídolo.',
  'Si dejas de respirar por la boca también ahorras dinero.',
  '¿La música del Subway Surfers tiene que sonar tan fuerte?',
  'Reportado por hacerme perder 10 segundos de vida.',
  '¿En qué criptomoneda invierto para olvidar este post?'
];

export const TRENDS_LIST = [
  {
    title: 'La Rebelión de los Gatos Tristes',
    emoji: '🐱',
    description: 'El algoritmo está obsesionado con gatos graciosos en Facebook.',
    targetId: 'fb',
    formatId: 'gato',
    multiplier: 3.5
  },
  {
    title: 'Hiper-estimulación Cerebral',
    emoji: '🎮',
    description: 'TikTok exige Subway Surfers en pantalla dividida y jerga Alfa con urgencia.',
    targetId: 'tk',
    formatId: 'video_sh',
    multiplier: 4.0
  },
  {
    title: 'Mindset de Tiburón de Estanque',
    emoji: '💼',
    description: 'LinkedIn exige infografías inútiles sobre levantarse a las 4 AM.',
    targetId: 'in',
    formatId: 'pastel',
    multiplier: 3.2
  },
  {
    title: 'Humillación de Wojaks Llorones',
    emoji: '💪',
    description: 'Reddit pide Gigachads mofándose de intelectuales con superioridad moral.',
    targetId: 'rd',
    formatId: 'chad',
    multiplier: 3.5
  },
  {
    title: 'Drama en la Red de Elon Musk',
    emoji: '🚀',
    description: 'Criptobros de X exigen hilos infinitos interminables para discutir sobre tokens absurdos.',
    targetId: 'tw',
    formatId: 'hilo',
    multiplier: 3.8
  }
];

export function generateMeme(
  audienceId: string,
  formatId: string,
  ingredientId: string,
  baseCps: number,
  activeTrend?: { targetId: string; formatId: string; multiplier: number; title: string }
): PublishedMeme {
  const aud = AUDIENCES.find(a => a.id === audienceId) || AUDIENCES[0];
  const form = FORMATS.find(f => f.id === formatId) || FORMATS[0];
  const ing = INGREDIENTS.find(i => i.id === ingredientId) || INGREDIENTS[0];

  // Title generation
  const titles = [
    `Un ${form.name} dirigido a ${aud.name} sobre ${ing.name}.`,
    `¿Quieres petarlo? ${form.name} diseñado para convencer a ${aud.name} usando ${ing.name}.`,
    `Por qué el truco definitivo de ${ing.name} vuelve locos a ${aud.name} (${form.name}).`,
    `${form.name} viral: explicando por qué ${ing.name} es la nueva religión de ${aud.name}.`
  ];

  const title = titles[Math.floor(Math.random() * titles.length)];
  
  // Calculate trend matching multiplier
  let trendMultiplier = 1.0;
  let isTrendMatch = false;
  if (activeTrend) {
    const isAudienceMatch = activeTrend.targetId === audienceId;
    const isFormatMatch = activeTrend.formatId === formatId;
    if (isAudienceMatch && isFormatMatch) {
      trendMultiplier = activeTrend.multiplier; // Perfect Match!
      isTrendMatch = true;
    } else if (isAudienceMatch || isFormatMatch) {
      trendMultiplier = (activeTrend.multiplier - 1) / 2 + 1; // Partial Match!
      isTrendMatch = true;
    }
  }

  const baseCalculatedCps = Math.ceil(baseCps * aud.multiplier * form.clickMultiplier * ing.boost);
  const finalCps = Math.ceil(baseCalculatedCps * trendMultiplier);
  
  // Pick 2-4 random comments
  const shuffledComments = [...FUNNY_COMMENTS].sort(() => 0.5 - Math.random());
  // Add direct feedback comment if trend match
  const comments = shuffledComments.slice(0, Math.floor(Math.random() * 2) + 2);
  if (isTrendMatch) {
    comments.unshift(`🔥 ¡Esto encaja 100% con la tendencia de "${activeTrend?.title}"! Súper alineado con el algoritmo.`);
  }

  return {
    id: 'meme_' + Date.now() + Math.floor(Math.random() * 1000),
    title,
    views: 0,
    cps: finalCps,
    reputationEffect: ing.reputation,
    timestamp: new Date().toLocaleTimeString(),
    likes: 0,
    comments,
    isTrendMatch
  };
}


export const TICKER_MOCK_NEWS = [
  { text: "🌸 BIENESTAR: Un creador comparte un tutorial para regar helechos con música clásica y relajar el ambiente.", category: "RELAX" },
  { text: "🍵 DETOX: El consumo de té de manzanilla se dispara en internet tras un tierno meme de un gatito durmiendo.", category: "BIENESTAR" },
  { text: "🧘‍♀️ CHILL: Expertos afirman que leer hilos de humor tranquilo reduce el estrés del teclado en un 95%.", category: "ZEN" },
  { text: "🍃 NATURALEZA: Se viraliza un vídeo en bucle de hojas de cerezo cayendo pacíficamente en slow-motion.", category: "CARIÑO" },
  { text: "🐱 GATITOS: El algoritmo global premia los vídeos de gatitos tapados con mantas de lana suave.", category: "AESTHETIC" },
  { text: "🌅 PASEO: Un coach de bienestar digital recomienda caminar descalzo por el césped húmedo hoy.", category: "SALUDABLE" },
  { text: "🌾 FLORES: Se declara el 'Día del Silencio Virtual' para regalar margaritas cibernéticas y sonrisas.", category: "COMUNIDAD" },
  { text: "🧸 CONFORT: Un oso de peluche gigante se convierte en la mascota pacífica y oficial del chat de desarrolladores.", category: "ZEN" }
];
