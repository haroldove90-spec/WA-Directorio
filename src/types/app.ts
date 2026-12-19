export type NavSection =
  | 'dashboard'
  | 'autopost'
  | 'directory'
  | 'lines'
  | 'logs'
  | 'settings';

export type GroupCategory = 'CDMX' | 'Vecinos' | 'Clasificados' | 'Oficios';

export interface SimulatedGroup {
  id: number;
  name: string;
  category: GroupCategory;
  members: number;
}

export interface WhatsAppLine {
  id: string;
  label: string;
  role: 'Principal' | 'Secundaria';
  phone: string;
  status: 'Conectado' | 'Pausado';
  assignedGroups: number;
  sentToday: number;
  lastActivity: string;
  battery: number;
}

export interface CampaignTemplate {
  id: string;
  title: string;
  category: string;
  message: string;
  flyerUrl: string;
  flyerLabel: string;
}

export interface BroadcastFeedItem {
  id: string;
  groupIndex: number;
  groupName: string;
  category: GroupCategory;
  lineLabel: string;
  messagePreview: string;
  hasFlyer: boolean;
  timestamp: string;
}

export interface BusinessRecord {
  id: string;
  nombre: string;
  giro: string;
  colonia: string;
  servicio: string;
  telefono: string;
  whatsapp: string;
}

export interface ChatMessage {
  id: string;
  sender: 'user' | 'bot';
  text: string;
  timestamp: string;
  matches?: BusinessRecord[];
  isFallback?: boolean;
  requestedColonia?: string;
  requestedGiro?: string;
}

export interface ActivityLog {
  id: string;
  type: 'autopost' | 'bot' | 'excel' | 'line';
  title: string;
  detail: string;
  source: string;
  timestamp: string;
  status: 'Exitoso' | 'Sugerencia' | 'Actualizado';
}

export interface AppSettings {
  demoSpeedMs: number;
  productionDelayLabel: string;
  botWelcomeMessage: string;
  spintaxGreetings: string[];
  spintaxClosings: string[];
}
