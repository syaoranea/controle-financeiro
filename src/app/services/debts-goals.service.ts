import { Injectable, inject } from '@angular/core';
import { SupabaseService } from '../supabase.service';

export type Debt = {
  id: string;
  user_id: string;
  nome: string;
  valor_total: number;
  valor_parcela: number | null;
  parcelas_restantes: number | null;
  data_registro: string;
};

@Injectable({ providedIn: 'root' })
export class DebtsService {
  private supabase = inject(SupabaseService).client;

  async fetchDebts(userId: string): Promise<Debt[]> {
    const { data, error } = await this.supabase.from('dividas')
      .select('*').eq('user_id', userId).order('data_registro', { ascending: false });
    if (error) { console.error(error); return []; }
    return data as Debt[];
  }

  async addDebt(userId: string, debt: Omit<Debt, 'id' | 'user_id' | 'data_registro'>) {
    const { error } = await this.supabase.from('dividas').insert({ user_id: userId, ...debt });
    if (error) throw error;
    return true;
  }

  async deleteDebt(id: string) {
    const { error } = await this.supabase.from('dividas').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
}

export type Goal = {
  id: string;
  user_id: string;
  descricao: string;
  status: 'ativa' | 'concluida';
  data_criacao: string;
};

@Injectable({ providedIn: 'root' })
export class GoalsService {
  private supabase = inject(SupabaseService).client;

  async fetchGoals(userId: string): Promise<Goal[]> {
    const { data, error } = await this.supabase.from('metas')
      .select('*').eq('user_id', userId).order('data_criacao', { ascending: false });
    if (error) { console.error(error); return []; }
    return data as Goal[];
  }

  async addGoal(userId: string, descricao: string): Promise<Goal | null> {
    const { data, error } = await this.supabase.from('metas')
      .insert([{ user_id: userId, descricao, status: 'ativa' }]).select().single();
    if (error) throw error;
    return data as Goal;
  }

  async deleteGoal(id: string) {
    const { error } = await this.supabase.from('metas').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
}
