import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InvestmentsService, PatrimonyHistory } from '../../services/investments.service';
import { DebtsService, Debt, GoalsService, Goal } from '../../services/debts-goals.service';
import { BudgetService } from '../../services/budget.service';
import { IncomeService } from '../../services/income.service';

@Component({
  selector: 'app-strategic-review',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './strategic-review.component.html',
  styleUrl: './strategic-review.component.scss'
})
export class StrategicReviewComponent implements OnInit {
  @Input() userId = '';

  private investmentsService = inject(InvestmentsService);
  private debtsService = inject(DebtsService);
  private goalsService = inject(GoalsService);
  private budgetService = inject(BudgetService);
  private incomeService = inject(IncomeService);

  historyData = signal<{ name: string; patrimonio: number }[]>([]);
  debts = signal<Debt[]>([]);
  goals = signal<Goal[]>([]);
  isLoading = signal(true);
  isGeneratingGoals = signal(false);
  suggestedGoals = signal<string[]>([]);
  showSuggestions = signal(false);
  financialMacros = signal({ renda: 0, despesas: 0 });

  // Bar chart state
  maxPatrimonio = () => Math.max(...this.historyData().map(d => d.patrimonio), 1);

  async ngOnInit() {
    if (!this.userId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    const [patrimonioData, debtsData, goalsData, budgetData, incomesData] = await Promise.all([
      this.investmentsService.fetchPatrimonyHistory(this.userId),
      this.debtsService.fetchDebts(this.userId),
      this.goalsService.fetchGoals(this.userId),
      this.budgetService.fetchMonthlyBudgetOverview(this.userId),
      this.incomeService.fetchMonthlyIncome(this.userId)
    ]);

    const formatted = patrimonioData.map((item: PatrimonyHistory) => {
      const [month, year] = item.mes_ano.split('/');
      const d = new Date(Number(year), Number(month) - 1, 1);
      const monthStr = d.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
      return { name: monthStr.charAt(0).toUpperCase() + monthStr.slice(1), patrimonio: Number(item.valor_total) };
    });

    if (formatted.length === 0) {
      const today = new Date();
      const m = today.toLocaleDateString('pt-BR', { month: 'short' }).replace('.', '');
      formatted.push({ name: m.charAt(0).toUpperCase() + m.slice(1), patrimonio: 0 });
    }

    this.historyData.set(formatted);
    this.debts.set(debtsData);
    this.goals.set(goalsData);
    const totalRenda = incomesData.reduce((acc: number, i: any) => acc + Number(i.valor), 0);
    this.financialMacros.set({ renda: totalRenda, despesas: budgetData.totalDespesas });
    this.isLoading.set(false);
  }

  async handleGenerateGoals() {
    this.isGeneratingGoals.set(true);
    this.showSuggestions.set(true);
    this.suggestedGoals.set([]);
    try {
      const totalDividas = this.debts().reduce((acc, d) => acc + Number(d.valor_total), 0);
      const response = await fetch('https://controle-financeiro.vercel.app/api/suggest-goals', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rendaMes: this.financialMacros().renda, gastoMes: this.financialMacros().despesas, totalDividas })
      });
      if (!response.ok) throw new Error('Falha ao gerar metas');
      const data = await response.json();
      this.suggestedGoals.set(data.metas || []);
    } catch (e) {
      alert('Não foi possível gerar sugestões neste momento.');
      this.showSuggestions.set(false);
    } finally {
      this.isGeneratingGoals.set(false);
    }
  }

  async handleSelectGoal(descricao: string) {
    if (!this.userId) return;
    const novaMeta = await this.goalsService.addGoal(this.userId, descricao);
    if (novaMeta) {
      this.goals.update(prev => [novaMeta, ...prev]);
      this.showSuggestions.set(false);
    }
  }

  async handleDeleteGoal(id: string) {
    await this.goalsService.deleteGoal(id);
    this.goals.update(prev => prev.filter(g => g.id !== id));
  }

  getBarHeight(patrimonio: number) {
    return Math.max((patrimonio / this.maxPatrimonio()) * 100, 2);
  }

  formatPatrimonio(val: number) {
    return val >= 1000 ? `R$${(val / 1000).toFixed(0)}k` : `R$${val.toFixed(0)}`;
  }
}
