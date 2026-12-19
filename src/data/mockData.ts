import {
  ActivityLog,
  AppSettings,
  BusinessRecord,
  CampaignTemplate,
  GroupCategory,
  SimulatedGroup,
  WhatsAppLine,
} from '../types/app';

export const HAROLD_AVATAR_URL =
  '/src/assets/images/avatar_harold_1797698220626.jpg';

export const CAMPAIGN_TEMPLATES: CampaignTemplate[] = [
  {
    id: 'plomeria',
    title: 'Plomería Express 24/7',
    category: 'Oficios y Urgencias',
    message:
      '¿Fuga de agua, drenaje tapado o falla en tu boiler? Atendemos urgencias en CDMX y Área Metropolitana en menos de 45 minutos.\n\n✅ Diagnóstico honesto y garantía por escrito\n✅ Facturamos y aceptamos tarjeta o transferencia\n📲 Cotiza directo por WhatsApp: 55 4821 9034',
    flyerUrl: '/src/assets/images/flyer_plomeria_1797698217615.jpg',
    flyerLabel: 'flyer_plomeria_express.jpg',
  },
  {
    id: 'arquitectos',
    title: 'Arquitectos y Remodelaciones',
    category: 'Diseño y Construcción',
    message:
      'Transformamos tu departamento, casa o local comercial con diseño arquitectónico llave en mano.\n\n📐 Planos, renders 3D, permisos y ejecución total\n🏠 Especialistas en Roma, Condesa, Del Valle y Polanco\n📲 Agenda tu visita sin costo: 55 3910 4482',
    flyerUrl: '/src/assets/images/flyer_arquitectura_1797698218286.jpg',
    flyerLabel: 'flyer_arquitectura_remodelacion.jpg',
  },
  {
    id: 'electricista',
    title: 'Electricista Urgente',
    category: 'Instalaciones Eléctricas',
    message:
      'Servicio técnico eléctrico certificado para casa y negocio. Solucionamos cortos circuitos, cambio de centros de carga, tierras físicas e iluminación LED.\n\n⚡ Atención inmediata hoy mismo\n🛠️ Material de primera calidad y presupuesto claro\n📲 Escríbenos ahora: 55 6190 2275',
    flyerUrl: '/src/assets/images/flyer_electricista_1797698218264.jpg',
    flyerLabel: 'flyer_electricista_urgente.jpg',
  },
];

export const INITIAL_LINES: WhatsAppLine[] = [
  {
    id: 'line-1',
    label: 'Línea 1',
    role: 'Principal',
    phone: '+52 55 4189 2301',
    status: 'Conectado',
    assignedGroups: 54,
    sentToday: 368,
    lastActivity: 'hace 3 min',
    battery: 94,
  },
  {
    id: 'line-2',
    label: 'Línea 2',
    role: 'Secundaria',
    phone: '+52 55 6832 1049',
    status: 'Conectado',
    assignedGroups: 54,
    sentToday: 356,
    lastActivity: 'hace 3 min',
    battery: 88,
  },
  {
    id: 'line-3',
    label: 'Línea 3',
    role: 'Secundaria',
    phone: '+52 55 7294 5518',
    status: 'Conectado',
    assignedGroups: 53,
    sentToday: 351,
    lastActivity: 'hace 4 min',
    battery: 91,
  },
  {
    id: 'line-4',
    label: 'Línea 4',
    role: 'Secundaria',
    phone: '+52 55 8941 6670',
    status: 'Conectado',
    assignedGroups: 53,
    sentToday: 345,
    lastActivity: 'hace 4 min',
    battery: 82,
  },
];

const GROUP_SEEDS: Record<GroupCategory, string[]> = {
  CDMX: [
    'Directorio CDMX Servicios Confiables',
    'Recomendaciones CDMX Centro',
    'Negocios y Servicios Roma Norte',
    'Emprendedores Condesa CDMX',
    'Red Comercial Polanco',
    'Servicios del Hogar Del Valle',
    'CDMX Conecta Negocios',
    'Guía de Servicios Narvarte',
    'Profesionales CDMX Sur',
    'Comunidad Empresarial Reforma',
    'CDMX Soluciones Rápidas',
    'Servicios Verificados Coyoacán',
    'Directorio Activo Benito Juárez',
    'Mercado Local Cuauhtémoc',
    'Servicios Residenciales Miguel Hidalgo',
    'CDMX Atención Inmediata',
    'Red de Confianza Santa Fe',
  ],
  Vecinos: [
    'Vecinos Zona Norte',
    'Vecinos Roma y Condesa Unidos',
    'Vecinos Colonia Del Valle',
    'Vecinos Narvarte Poniente',
    'Vecinos Ciudad Satélite',
    'Vecinos Polanco Sección III',
    'Vecinos Centro Histórico',
    'Vecinos Nápoles y Escandón',
    'Vecinos San Ángel y Pedregal',
    'Vecinos Lindavista Activos',
    'Vecinos Coyoacán Centro',
    'Vecinos Interlomas y Tecamachalco',
    'Vecinos Anzures y Granada',
    'Vecinos Portales y Álamos',
  ],
  Clasificados: [
    'Clasificados CDMX Oficial',
    'Anuncios y Servicios Zona Metro',
    'Clasificados Satélite y Naucalpan',
    'Mercado Vecinal Del Valle',
    'Publica tu Negocio CDMX',
    'Clasificados Roma - Juárez',
    'Oportunidades y Servicios Sur',
    'Bazar y Servicios Narvarte',
    'Avisos Clasificados Polanco',
    'Tu Servicio al Día CDMX',
    'Clasificados Express Estado de México',
    'Anuncios Verificados Centro',
    'Red de Ofertas Locales',
  ],
  Oficios: [
    'Oficios y Reparaciones CDMX',
    'Plomeros y Electricistas Recomendados',
    'Mantenimiento Residencial CDMX',
    'Constructores y Arquitectos MX',
    'Técnicos de Confianza 24/7',
    'Urgencias del Hogar CDMX',
    'Remodelación y Acabados Metro',
    'Especialistas en Mantenimiento Sur',
    'Red de Maestros y Técnicos',
    'Servicios Generales y Cerrajería',
  ],
};

const CATEGORY_COUNTS: Record<GroupCategory, number> = {
  CDMX: 68,
  Vecinos: 54,
  Clasificados: 52,
  Oficios: 40,
};

function buildSimulatedGroups(): SimulatedGroup[] {
  const groups: SimulatedGroup[] = [];
  let idCounter = 1;
  const categories: GroupCategory[] = ['CDMX', 'Vecinos', 'Clasificados', 'Oficios'];

  for (const category of categories) {
    const targetCount = CATEGORY_COUNTS[category];
    const seeds = GROUP_SEEDS[category];
    for (let i = 0; i < targetCount; i++) {
      const baseName = seeds[i % seeds.length];
      const edition = Math.floor(i / seeds.length);
      const name = edition === 0 ? baseName : `${baseName} #${edition + 1}`;
      const members = 185 + ((idCounter * 37) % 690);
      groups.push({
        id: idCounter,
        name,
        category,
        members,
      });
      idCounter++;
    }
  }

  return groups;
}

export const SIMULATED_GROUPS: SimulatedGroup[] = buildSimulatedGroups();

export const INITIAL_DIRECTORY_RECORDS: BusinessRecord[] = [
  // Arquitectos
  {
    id: 'biz-01',
    nombre: 'Taller Cúbica Arquitectura',
    giro: 'Arquitecto',
    colonia: 'Centro',
    servicio: 'Remodelación integral de locales, departamentos y planos ejecutivos',
    telefono: '55 5512 4890',
    whatsapp: '525555124890',
  },
  {
    id: 'biz-02',
    nombre: 'Estudio Arq. Mendoza & Asociados',
    giro: 'Arquitecto',
    colonia: 'Centro',
    servicio: 'Diseño residencial, renders 3D y regularización de obra',
    telefono: '55 4198 3302',
    whatsapp: '525541983302',
  },
  {
    id: 'biz-03',
    nombre: 'Vértice Diseño & Obra',
    giro: 'Arquitecto',
    colonia: 'Roma',
    servicio: 'Interiorismo contemporáneo y remodelaciones llave en mano',
    telefono: '55 5207 8411',
    whatsapp: '525552078411',
  },
  {
    id: 'biz-04',
    nombre: 'Arq. Valeria Soto Studio',
    giro: 'Arquitecto',
    colonia: 'Condesa',
    servicio: 'Ampliaciones, terrazas urbanas y diseño de cocinas',
    telefono: '55 6314 2908',
    whatsapp: '525563142908',
  },
  {
    id: 'biz-05',
    nombre: 'Grupo Polanco Arquitectura',
    giro: 'Arquitecto',
    colonia: 'Polanco',
    servicio: 'Proyectos corporativos, oficinas y residencias de alto nivel',
    telefono: '55 5280 7144',
    whatsapp: '525552807144',
  },

  // Plomeros
  {
    id: 'biz-06',
    nombre: 'Plomería Express Roma 24/7',
    giro: 'Plomero',
    colonia: 'Roma',
    servicio: 'Detección de fugas, destape de drenajes e instalación de boilers',
    telefono: '55 4821 9034',
    whatsapp: '525548219034',
  },
  {
    id: 'biz-07',
    nombre: 'HidroServicios Del Valle',
    giro: 'Plomero',
    colonia: 'Del Valle',
    servicio: 'Bombas presurizadoras, tinacos, tubería cobre y PPR',
    telefono: '55 5688 1247',
    whatsapp: '525556881247',
  },
  {
    id: 'biz-08',
    nombre: 'Plomería Técnica Narvarte',
    giro: 'Plomero',
    colonia: 'Narvarte',
    servicio: 'Reparación urgente de fugas, llaves mezcladoras y WC',
    telefono: '55 5536 9081',
    whatsapp: '525555369081',
  },
  {
    id: 'biz-09',
    nombre: 'Solución Hidráulica Satélite',
    giro: 'Plomero',
    colonia: 'Satélite',
    servicio: 'Mantenimiento de cisternas, calentadores solares y fugas',
    telefono: '55 5393 7420',
    whatsapp: '525553937420',
  },

  // Electricistas
  {
    id: 'biz-10',
    nombre: 'ElectroRápido CDMX Centro',
    giro: 'Electricista',
    colonia: 'Centro',
    servicio: 'Cortos circuitos, centros de carga y cableado residencial',
    telefono: '55 6190 2275',
    whatsapp: '525561902275',
  },
  {
    id: 'biz-11',
    nombre: 'Ingeniería Eléctrica Condesa',
    giro: 'Electricista',
    colonia: 'Condesa',
    servicio: 'Iluminación arquitectónica LED, tierras físicas y tableros',
    telefono: '55 5211 6630',
    whatsapp: '525552116630',
  },
  {
    id: 'biz-12',
    nombre: 'Voltaje Seguro Del Valle',
    giro: 'Electricista',
    colonia: 'Del Valle',
    servicio: 'Instalación de cargadores EV, pastillas térmicas y balanceo',
    telefono: '55 5559 4018',
    whatsapp: '525555594018',
  },
  {
    id: 'biz-13',
    nombre: 'Técnicos Eléctricos Satélite',
    giro: 'Electricista',
    colonia: 'Satélite',
    servicio: 'Urgencias eléctricas 24 hrs y mantenimiento a comercios',
    telefono: '55 5562 8893',
    whatsapp: '525555628893',
  },

  // Cerrajeros
  {
    id: 'biz-14',
    nombre: 'Cerrajería 24 Horas Roma',
    giro: 'Cerrajero',
    colonia: 'Roma',
    servicio: 'Apertura sin daños, chapas de alta seguridad y llaves con chip',
    telefono: '55 4712 3905',
    whatsapp: '525547123905',
  },
  {
    id: 'biz-15',
    nombre: 'Llave Maestra Polanco',
    giro: 'Cerrajero',
    colonia: 'Polanco',
    servicio: 'Cerraduras inteligentes biométricas y apertura automotriz',
    telefono: '55 5254 9126',
    whatsapp: '525552549126',
  },
  {
    id: 'biz-16',
    nombre: 'Cerrajería Express Narvarte',
    giro: 'Cerrajero',
    colonia: 'Narvarte',
    servicio: 'Cambio de combinaciones, duplicados y urgencias en 20 min',
    telefono: '55 5682 4419',
    whatsapp: '525556824419',
  },
  {
    id: 'biz-17',
    nombre: 'Seguridad Total Del Valle',
    giro: 'Cerrajero',
    colonia: 'Del Valle',
    servicio: 'Instalación de chapas multipunto y control de acceso',
    telefono: '55 5523 7045',
    whatsapp: '525555237045',
  },

  // Abogados
  {
    id: 'biz-18',
    nombre: 'Despacho Jurídico Herrera & Luna',
    giro: 'Abogado',
    colonia: 'Centro',
    servicio: 'Asesoría civil, contratos de arrendamiento y escrituración',
    telefono: '55 5518 6720',
    whatsapp: '525555186720',
  },
  {
    id: 'biz-19',
    nombre: 'Corporativo Legal Polanco',
    giro: 'Abogado',
    colonia: 'Polanco',
    servicio: 'Derecho mercantil, constitución de empresas y registro de marca',
    telefono: '55 5203 1954',
    whatsapp: '525552031954',
  },
  {
    id: 'biz-20',
    nombre: 'Abogados Familiares Narvarte',
    giro: 'Abogado',
    colonia: 'Narvarte',
    servicio: 'Derecho familiar, sucesiones, testamentos y mediación',
    telefono: '55 5543 8210',
    whatsapp: '525555438210',
  },

  // Veterinarios
  {
    id: 'biz-21',
    nombre: 'Hospital Veterinario Condesa',
    giro: 'Veterinario',
    colonia: 'Condesa',
    servicio: 'Urgencias 24/7, vacunas, cirugía y rayos X digitales',
    telefono: '55 5286 3340',
    whatsapp: '525552863340',
  },
  {
    id: 'biz-22',
    nombre: 'Clínica PetCare Roma',
    giro: 'Veterinario',
    colonia: 'Roma',
    servicio: 'Consulta general, estética canina y laboratorio clínico',
    telefono: '55 5564 1189',
    whatsapp: '525555641189',
  },
  {
    id: 'biz-23',
    nombre: 'Veterinaria Amigos Del Valle',
    giro: 'Veterinario',
    colonia: 'Del Valle',
    servicio: 'Medicina preventiva, odontología veterinaria y pensión',
    telefono: '55 5575 6092',
    whatsapp: '525555756092',
  },
  {
    id: 'biz-24',
    nombre: 'Centro Veterinario Satélite',
    giro: 'Veterinario',
    colonia: 'Satélite',
    servicio: 'Hospitalización, ultrasonido y consultas a domicilio',
    telefono: '55 5393 2814',
    whatsapp: '525553932814',
  },
];

export const BASE_EXTERNAL_CONTACTS_OFFSET = 3842 - INITIAL_DIRECTORY_RECORDS.length;

export const INITIAL_SETTINGS: AppSettings = {
  demoSpeedMs: 1200,
  productionDelayLabel: '2 a 5 min',
  botWelcomeMessage:
    '¡Hola! 👋 Soy el *Bot Buscador de Directorio MX*.\n\nEscribe el servicio y colonia que necesitas (por ejemplo: _"arquitecto en centro"_, _"plomero roma"_ o _"electricista"_) y te comparto contactos verificados al instante.',
  spintaxGreetings: [
    '¡Hola vecinos! Les compartimos esta recomendación:',
    '¡Buen día grupo! Por si alguien requiere este servicio:',
    '¡Qué tal a todos! Dejamos por aquí este contacto de confianza:',
    '¡Hola comunidad! Excelente opción disponible hoy:',
    'Saludos al grupo, compartimos servicio disponible en la zona:',
    '¡Buenas tardes vecinos! Para quien necesite apoyo profesional:',
  ],
  spintaxClosings: [
    '— Pregunten sin compromiso, excelente atención.',
    '— Quedamos a sus órdenes por mensaje directo.',
    '— Atención rápida y presupuesto claro el mismo día.',
    '— Recomendado por clientes de la zona.',
    '— Escríbenos directo y mencionen que vienen del grupo.',
    '— Disponibilidad inmediata hoy mismo.',
  ],
};

export const INITIAL_LOGS: ActivityLog[] = [
  {
    id: 'log-1',
    type: 'autopost',
    title: 'Campaña Plomería Express 24/7 finalizada',
    detail: '214/214 grupos publicados con rotación Spintax en 4 líneas',
    source: 'AutoPost Multi-Línea',
    timestamp: 'Hace 3 min',
    status: 'Exitoso',
  },
  {
    id: 'log-2',
    type: 'bot',
    title: 'Consulta: "arquitecto en centro"',
    detail: '2 negocios encontrados en Centro (Taller Cúbica, Estudio Arq. Mendoza)',
    source: 'Bot Directorio MX',
    timestamp: 'Hace 7 min',
    status: 'Exitoso',
  },
  {
    id: 'log-3',
    type: 'bot',
    title: 'Consulta: "plomero roma"',
    detail: '1 coincidencia exacta en Roma (Plomería Express Roma 24/7)',
    source: 'Bot Directorio MX',
    timestamp: 'Hace 14 min',
    status: 'Exitoso',
  },
  {
    id: 'log-4',
    type: 'excel',
    title: 'Base sincronizada: directorio_negocios_2026.xlsx',
    detail: '3,842 registros activos indexados en 6 giros y 7 colonias principales',
    source: 'Gestor Excel',
    timestamp: 'Hoy, 09:15',
    status: 'Actualizado',
  },
  {
    id: 'log-5',
    type: 'line',
    title: 'Verificación de sesión multi-línea',
    detail: '4 de 4 líneas conectadas y sincronizadas sin alertas anti-spam',
    source: 'Monitor QR',
    timestamp: 'Hoy, 08:30',
    status: 'Exitoso',
  },
];

export function applySpintax(
  baseMessage: string,
  iteration: number,
  enabled: boolean,
  greetings: string[],
  closings: string[]
): string {
  const cleanBody = baseMessage.trim();
  if (!enabled || greetings.length === 0 || closings.length === 0) {
    return cleanBody;
  }
  const greeting = greetings[iteration % greetings.length];
  const closing = closings[(iteration * 3 + 1) % closings.length];
  return `${greeting}\n\n${cleanBody}\n\n${closing}`;
}

export function formatCurrentTime(): string {
  return new Date().toLocaleTimeString('es-MX', {
    hour: '2-digit',
    minute: '2-digit',
  });
}
