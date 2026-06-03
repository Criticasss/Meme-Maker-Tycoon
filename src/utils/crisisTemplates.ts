import { GameCrisis } from '../types';

export const CRISIS_TEMPLATES = [
  {
    title: '🍵 MOMENTO DEL TÉ: PAUSA RESPIRATORIA',
    description: 'El ritmo acelerado de internet se toma un respiro. Eres invitado a desconectar unos instantes, inspirar hondo y saborear una deliciosa infusión caliente de manzanilla silvestre mientras contemplas plantas virtuales.',
    icon: 'Compass',
    options: [
      {
        text: 'Poner música de lluvia suave de fondo y desear un feliz día a todos.',
        statEffect: {
          clicksPercent: 1.3,
          reputation: 15,
          clicks: 300,
          durationBoost: { target: 'all', multiplier: 2.0, durationSeconds: 15 }
        },
        narrativeText: '¡BIENESTAR DULCE! Tus seguidores se han relajado tanto que comparten tu contenido como símbolo de paz interior. Tus clicks se multiplican por x2 durante 15 segundos.'
      },
      {
        text: 'Preparar una taza de té y subir una foto estética con iluminación cálida.',
        statEffect: {
          reputation: 25,
          clicks: 150
        },
        narrativeText: '¡ESTRELLA COZY! Generas una gran ola de comodidad. Los entusiastas de las tazas bonitas inundan tu perfil de corazones, reforzando tu reputación social.'
      },
      {
        text: 'Guiar una mini meditación respiratoria en vivo para calmar el feed colectivo.',
        statEffect: {
          clicksPercent: 1.4,
          reputation: 10,
          clicks: 800,
          durationBoost: { target: 'manual', multiplier: 2.5, durationSeconds: 15 }
        },
        narrativeText: '¡RESPIRACIÓN COLECTIVA! Miles de personas inhalan y exhalan contigo al unísono. Ese estado mental multiplica tus clicks manuales por x2.5 durante 15 segundos.'
      }
    ]
  },
  {
    title: '🐱 REUNIÓN DE GATITOS ADORMILADOS',
    description: 'Una adorable avalancha de fotos y vídeos de gatitos durmiendo pacíficamente bajo los rayos del sol inunda el algoritmo actual. Todo el mundo suspira de ternura.',
    icon: 'Heart',
    options: [
      {
        text: 'Publicar una pata esponjosa de gato amasando mantas virtuales.',
        statEffect: {
          clicksPercent: 1.5,
          reputation: 10,
          clicks: 1200
        },
        narrativeText: '¡PURA TERNURA! Ha sido un éxito absoluto. El algoritmo promueve tu contenido y la audiencia hace doble clic con cuidado para no despertar al gatito.'
      },
      {
        text: 'Ofrecer una charla silenciosa sobre las sonrisas felinas y el bienestar de los animales.',
        statEffect: {
          reputation: 30,
          clicks: -50 // un enfoque tan dulce y libre de sponsors
        },
        narrativeText: '¡HÉROE DE LOS ANIMALES! Tu reputación crece exponencialmente. Organizaciones benéficas te felicitan públicamente y te coronan rey de la bondad.'
      },
      {
        text: 'Poner de fondo un suave ronroneo en bucle para arrullar las mentes ruidosas.',
        statEffect: {
          clicks: 2000,
          reputation: 15,
          durationBoost: { target: 'passive', multiplier: 2.2, durationSeconds: 15 }
        },
        narrativeText: '¡TERAPIA DE RONRONEO! El sonido pacífico relaja a las granjas automatizadas. Tus ingresos pasivos aumentan x2.2 y dejas un rastro de pura sonrisas.'
      }
    ]
  },
  {
    title: '🍃 BRISA REFRESCANTE DE INSPIRACIÓN',
    description: 'Un suave viento de creatividad sopla sobre tu estudio virtual. Sientes una hermosa oleada de ideas fluidas para componer historias maravillosas sin ningún tipo de presión.',
    icon: 'Sparkles',
    options: [
      {
        text: 'Escribir un poema corto y tierno sobre el rocío matutino en las hojas.',
        statEffect: {
          clicksPercent: 1.3,
          reputation: 20,
          clicks: 1000
        },
        narrativeText: '¡POETA SENSIBLE! Los lectores se emocionan y lo añaden a sus carpetas de favoritos. Disfrutas de un ascenso orgánico y respetuoso.'
      },
      {
        text: 'Dedicar hermosas palabras de agradecimiento sincero a todas las personas que te apoyan.',
        statEffect: {
          clicks: 8000,
          reputation: 20
        },
        narrativeText: '¡CONEXIÓN HUMANA! Tu gratitud sincera se esparce de forma hermosa por las redes. Las personas se sienten valoradas y te recompensan con abundantes clicks.'
      },
      {
        text: 'Sentarte en silencio durante 30 segundos observando tu taza favorita.',
        statEffect: {
          reputation: 15,
          clicks: 500,
          durationBoost: { target: 'passive', multiplier: 2.0, durationSeconds: 20 }
        },
        narrativeText: '¡ZEN TOTAL! La sencillez de contemplar una taza te otorga una claridad maravillosa, elevando el rendimiento de tus granjas de contenido pasivo x2.'
      }
    ]
  },
  {
    title: '🍉 MERIENDA EN EL PARQUE CIBERNÉTICO',
    description: 'La comunidad decide organizar un picnic digital colectivo. Se comparten frutas frescas virtuales, acordes de ukelele, risas tranquilas y recomendaciones de buenos libros.',
    icon: 'Smile',
    options: [
      {
        text: 'Tejer una corona interactiva de margaritas silvestres para regalar a quien la necesite.',
        statEffect: {
          clicks: 25000,
          reputation: 25
        },
        narrativeText: '¡MARAVILLA DE REGALO! Todos quieren lucir tu hermosa artesanía floral digital. Eres acogido con amor, recibiendo un aluvión de gratitud y clicks de sol.'
      },
      {
        text: 'Compartir una receta casera de galletas de avena y plátano superfácil.',
        statEffect: {
          clicks: 12000,
          reputation: 30
        },
        narrativeText: '¡SABORES COZY! La receta cruza las pantallas inspirando meriendas en todo el mundo. Te ganas el aplauso de todos los cocineros tranquilos del feed.'
      },
      {
        text: 'Silenciar las notificaciones ruidosas y reproducir notas acústicas suaves.',
        statEffect: {
          clicks: 1500,
          reputation: 15
        },
        narrativeText: '¡ACÚSTICO RELAJANTE! Al silenciar el alboroto, creas un espacio seguro fantástico lleno de calma. Las personas acuden a curar su fatiga digital en tu rincón.'
      }
    ]
  },
  {
    title: '☀️ PASEO BAJO EL SOL DE LA MAÑANA',
    description: 'La luz dorada de las primeras horas entra por tu ventana virtual. El feed decide celebrar el placer de caminar descalzo por el césped con rocío y estirar las piernas sin prisas.',
    icon: 'Compass',
    options: [
      {
        text: 'Recomendar a tus amigos desconectar 5 minutos para estirarse cómodamente.',
        statEffect: {
          clicks: -200,
          reputation: 40
        },
        narrativeText: '¡BRILLO GENTIL! Aunque tomas un respiro pasivo, tu credibilidad humana de bienestar sube a lo más alto. Eres un refugio de salud mental en internet.'
      },
      {
        text: 'Publicar una foto de nubes suaves que tienen formas de conejitos mullidos.',
        statEffect: {
          clicks: 18000,
          reputation: 15
        },
        narrativeText: '¡CONEJITOS CELOSOS! Una foto de nubes desata sonrisas instantáneas por todo TikTok e Instagram. Los me gusta llueven como gotas de rocío agradable.'
      },
      {
        text: 'Compartir un sutil tutorial de estiramientos de dedos para programadores estresados.',
        statEffect: {
          clicksPercent: 1.4,
          reputation: 20,
          clicks: 15000
        },
        narrativeText: '¡MANOS ZEN! Programadores de todas partes te agradecen el alivio muscular en sus teclados. Tus clicks generales explotan gracias a su agradecimiento.'
      }
    ]
  }
];
