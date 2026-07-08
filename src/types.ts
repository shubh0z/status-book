export interface Payment {
  id: string;
  type: 'REGISTRATION' | 'RENEWAL';
  date: string; // ISO string
  planType: string;
  amount: number;
  duration: number; // in days
}

export interface Member {
  id: string;
  name: string;
  phone: string;
  daysFee: number;
  admissionFee: number;
  tenure: number; // in days
  startDate: string; // YYYY-MM-DD
  createdAt: string; // ISO string
  payments?: Payment[];
  photoUrl?: string; // Data URL for uploaded photo
  metadata?: { key: string; value: string }[];
  gender?: 'male' | 'female';
  groupId?: string;
}

export type TabType = 'dashboard' | 'add' | 'active' | 'due' | 'groups';

export interface Group {
  id: string;
  name: string;
  createdAt: string;
}

