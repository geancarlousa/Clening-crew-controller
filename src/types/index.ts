export type Role = 'admin' | 'leader';

export interface UserProfile {
  uid: string;
  email: string;
  name: string;
  role: Role;
}

export interface Customer {
  id: string;
  name: string;
  phone: string; // E.164 format prefered
  address: string;
  notes?: string;
  createdAt?: string;
}

export interface Leader {
  id: string;
  userId: string; // Linked to UserProfile.uid
  name: string;
  color?: string; // Hex color for calendar
}

export type JobStatus = 'new' | 'confirmed' | 'arriving' | 'started' | 'finished' | 'canceled';
export type JobFrequency = 'weekly' | 'biweekly' | 'monthly' | 'one-time';
export type JobCategory = 'regular' | 'deep';

export interface Job {
  id: string;
  customerId: string;
  leaderId: string | null;
  date: string; // YYYY-MM-DD
  time: string; // HH:MM
  status: JobStatus;
  category: JobCategory;
  frequency: JobFrequency;
  price: number;
  commissionRate: number; // Percentage (0-100)
  netValue: number;
  notes?: string;

  // Snapshot data (for display without joins)
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  leaderName?: string;
}

export interface SmsLog {
  id: string; // Firestore ID
  jobId: string;
  phone: string;
  message: string;
  sentAt: string; // ISO String
  status: 'sent' | 'failed';
  providerMsgId?: string;
  error?: string;
}

export interface AppSettings {
  defaultCommissionRate: number;
  smsTemplates: {
    [key: string]: {
      enabled: boolean;
      template: string;
    }
  }
}
