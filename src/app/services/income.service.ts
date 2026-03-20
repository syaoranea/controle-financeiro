import { Injectable, inject } from '@angular/core';
import { SupabaseService } from '../supabase.service';

export type Income = {
  id: string;
  user_id: string;
  valor: number;
  descricao: string;
  origem: string;
  data_recebimento: string;
};

@Injectable({ providedIn: 'root' })
export class IncomeService {
  private supabase = inject(SupabaseService).client;

  async fetchMonthlyIncome(userId: string): Promise<Income[]> {
    const startOfMonth = new Date();
    startOfMonth.setDate(1);
    startOfMonth.setHours(0, 0, 0, 0);

    const { data, error } = await this.supabase
      .from('receitas')
      .select('*')
      .eq('user_id', userId)
      .gte('data_recebimento', startOfMonth.toISOString())
      .order('data_recebimento', { ascending: false });

    if (error) { console.error('Error fetching income:', error); return []; }
    return data as Income[];
  }

  async addIncome(userId: string, income: Omit<Income, 'id' | 'user_id' | 'data_recebimento'>) {
    const { error } = await this.supabase.from('receitas').insert({
      user_id: userId,
      valor: income.valor,
      descricao: income.descricao,
      origem: income.origem
    });
    if (error) throw error;
    return true;
  }
}
