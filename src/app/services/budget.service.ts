import { Injectable, inject } from '@angular/core';
import { SupabaseService } from '../supabase.service';

export type BudgetCategory = {
  id: string;
  user_id: string;
  nome: string;
  limite_mensal: number;
  cor: string;
};

export type BudgetWithExpenses = BudgetCategory & { spent: number };

export type BudgetOverviewResult = {
  categories: BudgetWithExpenses[];
  totalDespesas: number;
};

@Injectable({ providedIn: 'root' })
export class BudgetService {
  private supabase = inject(SupabaseService).client;

  async fetchMonthlyBudgetOverview(userId: string): Promise<BudgetOverviewResult> {
    const { data: categories, error: catError } = await this.supabase
      .from('categorias_orcamento').select('*').eq('user_id', userId).order('nome', { ascending: true });

    if (catError) return { categories: [], totalDespesas: 0 };

    const now = new Date();
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).toISOString();
    const endOfMonth = new Date(now.getFullYear(), now.getMonth() + 1, 0, 23, 59, 59, 999).toISOString();

    const { data: expenses } = await this.supabase
      .from('despesas').select('categoria, valor').eq('user_id', userId)
      .gte('data_registro', startOfMonth).lte('data_registro', endOfMonth);

    let totalDespesas = 0;
    const categoryTotals: Record<string, number> = {};
    for (const exp of (expenses || [])) {
      categoryTotals[exp.categoria] = (categoryTotals[exp.categoria] || 0) + Number(exp.valor);
      totalDespesas += Number(exp.valor);
    }

    return {
      categories: (categories || []).map((cat: BudgetCategory) => ({ ...cat, spent: categoryTotals[cat.nome] || 0 })),
      totalDespesas
    };
  }

  async addCategory(userId: string, cat: Omit<BudgetCategory, 'id' | 'user_id'>) {
    const { data, error } = await this.supabase.from('categorias_orcamento')
      .insert([{ user_id: userId, ...cat }]).select();
    if (error) throw error;
    return data?.[0] as BudgetCategory;
  }

  async updateCategory(id: string, newLimit: number, newName?: string) {
    const updates: Partial<BudgetCategory> = { limite_mensal: newLimit };
    if (newName) updates.nome = newName;
    const { error } = await this.supabase.from('categorias_orcamento').update(updates).eq('id', id);
    if (error) throw error;
    return true;
  }

  async deleteCategory(id: string) {
    const { error } = await this.supabase.from('categorias_orcamento').delete().eq('id', id);
    if (error) throw error;
    return true;
  }
}
