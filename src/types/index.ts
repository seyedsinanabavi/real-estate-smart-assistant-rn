export type FileCategory = 'system' | 'personal' | 'target';

export interface Buyer {
  id: string;
  bName: string;
  bPhone: string;
  bArea?: string;
  bBudget: number;
  bPayment?: string;
  bPayNote?: string;
  bSource?: string;
  bNote?: string;
  createdAt: string;
}

export interface PropertyFile {
  id: string;
  fTitle: string;
  fPhone?: string;
  fArea?: string;
  fPrice: number;
  fMeter?: number;
  fType: FileCategory;
  fStatus?: 'sold' | 'rented' | 'active';
  fNote?: string;
  createdAt: string;
}

export interface TodoItem {
  id: string;
  text: string;
  done: boolean;
  createdAt: string;
}

export interface FollowUp {
  id: string;
  targetType: 'b' | 'f' | 'general';
  targetId?: string;
  title: string;
  date: string;
  note?: string;
  done: boolean;
}

export interface BackupPayload {
  app: 'real-estate-smart-assistant';
  version: number;
  exportedAt: string;
  data: {
    buyers: Buyer[];
    files: PropertyFile[];
    todos: TodoItem[];
    follows: FollowUp[];
  };
}
