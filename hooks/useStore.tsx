import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '../lib/supabaseClient';
import type { AppUser, Member, Expense, StoredSettlement } from '../types';
import type { AuthError, Session } from '@supabase/supabase-js';

interface StoreContextType {
  session: Session | null;
  user: AppUser | null;
  members: Member[];
  expenses: Expense[];
  settledState: Record<string, { settledDate: string; amount: number }>;
  loading: boolean;
  login: (email: string, passwordAttempt: string) => Promise<{ error: AuthError | null }>;
  register: (email: string, passwordAttempt: string) => Promise<{ error: AuthError | null }>;
  logout: () => Promise<void>;
  addMember: (name: string) => Promise<void>;
  updateMember: (id: string, newName: string) => Promise<void>;
  deleteMember: (id: string) => Promise<void>;
  addExpense: (expense: Omit<Expense, 'id' | 'user_id' | 'created_at' | 'date' | 'description'> & { description?: string | null }) => Promise<void>;
  deleteExpense: (id: string) => Promise<void>;
  toggleSettlement: (id: string, amount: number) => Promise<void>;
  isPrivacyPolicyOpen: boolean;
  openPrivacyPolicy: () => void;
  closePrivacyPolicy: () => void;
}

const StoreContext = createContext<StoreContextType | undefined>(undefined);

export const StoreProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);
  
  const [members, setMembers] = useState<Member[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [settledState, setSettledState] = useState<Record<string, { settledDate: string; amount: number }>>({});
  const [isPrivacyPolicyOpen, setPrivacyPolicyOpen] = useState(false);

  useEffect(() => {
    const getSession = async () => {
      const { data: { session } } = await supabase.auth.getSession();
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    };

    getSession();

    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setSession(session);
      setUser(session?.user ?? null);
      setLoading(false);
    });

    return () => {
      authListener.subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    if (user) {
      const fetchData = async () => {
        const { data: membersData, error: membersError } = await supabase.from('members').select('*').order('created_at');
        if (membersError) console.error('Error fetching members:', membersError);
        else setMembers(membersData || []);
        
        const { data: expensesData, error: expensesError } = await supabase.from('expenses').select('*').order('date', { ascending: false });
        if (expensesError) console.error('Error fetching expenses:', expensesError);
        else setExpenses(expensesData || []);
        
        const { data: settlementsData, error: settlementsError } = await supabase.from('settlements').select('*');
        if (settlementsError) console.error('Error fetching settlements:', settlementsError);
        else {
            const settledMap = (settlementsData || []).reduce((acc: Record<string, { settledDate: string; amount: number }>, s: StoredSettlement) => {
                acc[s.id] = { settledDate: s.settled_date, amount: s.amount };
                return acc;
            }, {});
            setSettledState(settledMap);
        }
      };
      fetchData();
    } else {
      setMembers([]);
      setExpenses([]);
      setSettledState({});
    }
  }, [user]);

  const login = async (email: string, passwordAttempt: string) => {
    const { error } = await supabase.auth.signInWithPassword({ email, password: passwordAttempt });
    return { error };
  };

  const register = async (email: string, passwordAttempt: string) => {
    // We only need to sign up. The confirmation email will handle the rest.
    // The user's first member is created when they first log in.
    const { error } = await supabase.auth.signUp({ email, password: passwordAttempt });
    return { error };
  };
  
  useEffect(() => {
    // After login, check if the user has any members. If not, create one.
    // This runs only when `user` changes and `members` have loaded.
    const createInitialMember = async () => {
       if (user && members.length === 0) {
            const { data: existingMembers, error: fetchError } = await supabase.from('members').select('id').limit(1);
            if (fetchError) {
                console.error("Error checking for existing members:", fetchError);
                return;
            }
            if (existingMembers && existingMembers.length === 0) {
                const username = user.email?.split('@')[0] || 'User';
                await addMember(username);
            }
       }
    };
    createInitialMember();
  }, [user, members]);


  const logout = async () => {
    await supabase.auth.signOut();
  };

  const addMember = async (name: string) => {
    if (!user || name.trim() === '') return;
    const { data, error } = await supabase.from('members').insert({ name, user_id: user.id }).select();
    if (error) console.error('Error adding member:', error);
    else if (data) setMembers(prev => [...prev, data[0]]);
  };

  const updateMember = async (id: string, newName: string) => {
    const { data, error } = await supabase.from('members').update({ name: newName }).eq('id', id).select();
    if (error) console.error('Error updating member:', error);
    else if (data) setMembers(prev => prev.map(m => m.id === id ? data[0] : m));
  };

  const deleteMember = async (id: string) => {
    const { error } = await supabase.from('members').delete().eq('id', id);
    if (error) console.error('Error deleting member:', error);
    else {
      setExpenses(prev => prev.filter(e => e.member_id !== id));
      setMembers(prev => prev.filter(m => m.id !== id));
    }
  };

  const addExpense = async (expenseData: Omit<Expense, 'id' | 'user_id' | 'created_at' | 'date' | 'description'> & { description?: string | null }) => {
    if (!user) return;
    const { data, error } = await supabase.from('expenses').insert({
        ...expenseData,
        description: expenseData.description || null,
        user_id: user.id,
        date: new Date().toISOString(),
    }).select();
    if (error) console.error('Error adding expense:', error);
    else if (data) setExpenses(prev => [data[0], ...prev]);
  };

  const deleteExpense = async (id: string) => {
    const { error } = await supabase.from('expenses').delete().eq('id', id);
    if (error) console.error('Error deleting expense:', error);
    else setExpenses(prev => prev.filter(e => e.id !== id));
  };
  
  const toggleSettlement = async (id: string, amount: number) => {
    if (!user) return;
    const isSettled = !!settledState[id];
    if (isSettled) {
        const { error } = await supabase.from('settlements').delete().match({ id, user_id: user.id });
        if (error) console.error('Error removing settlement:', error);
        else setSettledState(prev => {
            const newState = { ...prev };
            delete newState[id];
            return newState;
        });
    } else {
        const newSettlement = { id, user_id: user.id, settled_date: new Date().toISOString(), amount };
        const { error } = await supabase.from('settlements').insert(newSettlement);
        if (error) console.error('Error adding settlement:', error);
        else setSettledState(prev => ({ ...prev, [id]: { settledDate: newSettlement.settled_date, amount: newSettlement.amount } }));
    }
  };

  const value = {
    session,
    user,
    loading,
    members,
    expenses,
    settledState,
    login,
    register,
    logout,
    addMember,
    updateMember,
    deleteMember,
    addExpense,
    deleteExpense,
    toggleSettlement,
    isPrivacyPolicyOpen,
    openPrivacyPolicy: () => setPrivacyPolicyOpen(true),
    closePrivacyPolicy: () => setPrivacyPolicyOpen(false),
  };

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
};

export const useStore = (): StoreContextType => {
  const context = useContext(StoreContext);
  if (context === undefined) {
    throw new Error('useStore must be used within a StoreProvider');
  }
  return context;
};