import type { Session } from '@supabase/supabase-js';

export type AppUser = Session['user'];

export interface Member {
  id: string; // uuid
  name: string;
  user_id: string; // uuid
  created_at: string;
}

export interface Expense {
  id: string; // uuid
  user_id: string; // uuid
  member_id: string; // uuid
  amount: number;
  category: string;
  description: string | null;
  date: string; // timestamptz
  created_at: string;
}

export interface Settlement {
  from: string; // Member name
  to: string; // Member name
  amount: number;
}

export interface StoredSettlement {
    id: string; // "YYYY-MM|||From Name|||To Name"
    user_id: string; // uuid
    settled_date: string; // timestamptz
    amount: number;
}
