import { Injectable, inject } from '@angular/core';
import { SupabaseService } from '../supabase.service';

export type Expense = {
  id: string;
  user_id: string;
  valor: number;
  descricao: string;
  categoria: string;
  subcategoria?: string | null;
  is_credito?: boolean;
  data_registro: string;
};

@Injectable({ providedIn: 'root' })
export class ExpensesService {
  private supabase = inject(SupabaseService).client;

  async fetchDailyExpenses(userId: string, filter: string = 'hoje'): Promise<Expense[]> {
    const now = new Date();
    let startDate = new Date();
    let endDate = new Date();

    if (filter === 'hoje') {
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
    } else if (filter === 'semana') {
      startDate.setDate(now.getDate() - 6);
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
    } else if (filter === 'mes_atual') {
      startDate = new Date(now.getFullYear(), now.getMonth(), 1);
      endDate = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999);
    } else if (filter === 'ano') {
      startDate = new Date(now.getFullYear(), 0, 1);
      endDate = new Date(now.getFullYear(), 11, 31, 23, 59, 59, 999);
    } else if (filter === 'todos') {
      startDate = new Date(2000, 0, 1);
      endDate = new Date(2100, 0, 1);
    } else if (!isNaN(Number(filter)) && Number(filter) >= 1 && Number(filter) <= 12) {
      const monthIndex = Number(filter) - 1;
      startDate = new Date(now.getFullYear(), monthIndex, 1);
      endDate = new Date(now.getFullYear(), monthIndex + 1, 0, 23, 59, 59, 999);
    } else {
      startDate.setHours(0, 0, 0, 0);
      endDate.setHours(23, 59, 59, 999);
    }

    const { data, error } = await this.supabase
      .from('despesas')
      .select('*')
      .eq('user_id', userId)
      .gte('data_registro', startDate.toISOString())
      .lte('data_registro', endDate.toISOString())
      .order('data_registro', { ascending: false });

    if (error) { console.error('Error fetching expenses:', error); return []; }
    return data as Expense[];
  }

  async addExpense(userId: string, expense: Omit<Expense, 'id' | 'user_id' | 'data_registro'>) {
    const { data, error } = await this.supabase.from('despesas').insert([{
      user_id: userId,
      valor: expense.valor,
      descricao: expense.descricao,
      categoria: expense.categoria,
      subcategoria: expense.subcategoria || null,
      is_credito: expense.is_credito || false
    }]).select();
    if (error) throw error;
    return data?.[0] as Expense;
  }

  async updateExpense(id: string, updates: Partial<Omit<Expense, 'id' | 'user_id' | 'data_registro'>>) {
    const { error } = await this.supabase.from('despesas').update(updates).eq('id', id);
    if (error) throw error;
    return true;
  }

  async deleteExpense(id: string) {
    const { error } = await this.supabase.from('despesas').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
}
