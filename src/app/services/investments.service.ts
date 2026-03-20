import { Injectable, inject } from '@angular/core';
import { SupabaseService } from '../supabase.service';

export type Investment = {
  id: string;
  user_id: string;
  tipo: string;
  nome: string;
  valor_aplicado: number;
  valor_atual: number;
  data_aplicacao: string;
};

export type PatrimonyHistory = {
  id: string;
  user_id: string;
  mes_ano: string;
  valor_total: number;
  data_registro: string;
};

@Injectable({ providedIn: 'root' })
export class InvestmentsService {
  private supabase = inject(SupabaseService).client;

  async fetchMonthlyInvestments(userId: string): Promise<Investment[]> {
    const { data, error } = await this.supabase.from('investimentos')
      .select('*').eq('user_id', userId).order('data_aplicacao', { ascending: false });
    if (error) { console.error(error); return []; }
    return data as Investment[];
  }

  async addInvestment(userId: string, inv: { tipo: string; nome: string; valor_aplicado: number }) {
    const { data, error } = await this.supabase.from('investimentos').insert([{
      user_id: userId, tipo: inv.tipo, nome: inv.nome,
      valor_aplicado: inv.valor_aplicado, valor_atual: inv.valor_aplicado
    }]).select();
    if (error) throw error;
    return data?.[0] as Investment;
  }

  async updateInvestmentValue(id: string, newValorAtual: number) {
    const { error } = await this.supabase.from('investimentos').update({ valor_atual: newValorAtual }).eq('id', id);
    if (error) throw error;
    return true;
  }

  async deleteInvestment(id: string) {
    const { error } = await this.supabase.from('investimentos').delete().eq('id', id);
    if (error) throw error;
    return true;
  }

  async fetchPatrimonyHistory(userId: string): Promise<PatrimonyHistory[]> {
    const { data, error } = await this.supabase.from('historico_patrimonio')
      .select('*').eq('user_id', userId).order('data_registro', { ascending: true });
    if (error) { console.error(error); return []; }
    return data as PatrimonyHistory[];
  }

  async savePatrimonyHistory(userId: string, totalValue: number) {
    const today = new Date();
    const mesAno = `${String(today.getMonth() + 1).padStart(2, '0')}/${today.getFullYear()}`;
    const { data: existing } = await this.supabase.from('historico_patrimonio')
      .select('id').eq('user_id', userId).eq('mes_ano', mesAno).maybeSingle();
    
    if (existing) {
      await this.supabase.from('historico_patrimonio').update({ valor_total: totalValue, data_registro: new Date().toISOString() }).eq('id', (existing as any).id);
    } else {
      await this.supabase.from('historico_patrimonio').insert([{ user_id: userId, mes_ano: mesAno, valor_total: totalValue }]);
    }
  }
}
