export interface Habit {
  id: string;
  name: string;
  streak: number;
  lastCompletedDate: string | null; // YYYY-MM-DD
  history: Record<string, boolean>; // date -> completed
}

export interface FinancialGoal {
  target: number;
  earned: number;
  transactions: Transaction[];
}

export interface Transaction {
  id: string;
  date: string;
  amount: number;
  description: string;
}

export interface DailyStats {
  date: string;
  contacts: number;
  listings: number; // Angariações
  buyers: number; // Compradores
  timeTracking: {
    phone: number; // seconds
    whatsapp: number;
    sms: number;
    social: number;
  };
}

export enum AudienceType {
  FRIEND = 'Amigos',
  FAMILY = 'Família',
  ACQUAINTANCE = 'Conhecidos',
  STRANGER = 'Desconhecidos (Cold Call)',
}

export enum ObjectionType {
  NONE = 'Sem Objeção',
  NO_EXCLUSIVE = 'Não quero exclusivos',
  NO_AGENCY = 'Não quero imobiliárias',
  NO_COMMISSION = 'Não quero pagar comissões',
  HIGH_COMMISSION = 'A comissão é alta',
  MULTIPLE_AGENCIES = 'Não quero trabalhar apenas com uma',
}