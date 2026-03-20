import { Component, Input, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpensesService, Expense } from '../../services/expenses.service';
import { IncomeService } from '../../services/income.service';
import { EXPENSE_CATEGORIES } from '../../categories';

@Component({
  selector: 'app-revisar-extrato',
  standalone: true,
  imports: [CommonModule],
  template: `
<div class="space-y-6 max-w-4xl mx-auto">
  <div class="flex flex-col gap-2">
    <h1 class="text-3xl font-bold tracking-tight">Revisar Extrato</h1>
    <p class="text-[var(--muted-foreground)]">Confira suas movimentações recentes para evitar surpresas e ajustar excessos rapidamente.</p>
  </div>

  <div class="card border border-[var(--border)] rounded-xl overflow-hidden">
    <div class="p-6 border-b border-[var(--border)] flex items-center justify-between">
      <div>
        <h3 class="text-xl font-bold">📋 Extrato do Mês</h3>
        <p class="text-sm text-[var(--muted-foreground)] mt-1">Todas as suas movimentações do mês atual.</p>
      </div>
      <div class="flex gap-3 text-sm">
        <div class="text-right">
          <p class="text-[var(--muted-foreground)] text-xs">Total Gastos</p>
          <p class="font-bold text-red-400">R$ {{ totalExpenses() | number:'1.2-2' }}</p>
        </div>
        <div class="text-right">
          <p class="text-[var(--muted-foreground)] text-xs">Total Renda</p>
          <p class="font-bold text-emerald-400">R$ {{ totalIncome() | number:'1.2-2' }}</p>
        </div>
      </div>
    </div>
    <div class="divide-y divide-[var(--border)]">
      @if (isLoading()) {
        <div class="flex justify-center py-10"><span class="animate-spin text-2xl text-[var(--muted-foreground)]">⟳</span></div>
      } @else if (allTransactions().length === 0) {
        <div class="py-12 text-center text-[var(--muted-foreground)]">
          <p class="text-2xl mb-2">📭</p>
          <p class="font-medium">Nenhuma movimentação este mês.</p>
        </div>
      } @else {
        @for (tx of allTransactions(); track tx.id) {
          <div class="flex items-center gap-4 px-6 py-4 hover:bg-[var(--accent)]/10 transition-colors">
            <div [class]="'w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ' + (tx.type === 'expense' ? 'bg-red-500/10' : 'bg-emerald-500/10')">
              <span class="text-base">{{ tx.icon }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-semibold text-sm truncate">{{ tx.descricao }}</p>
              <p class="text-xs text-[var(--muted-foreground)]">{{ tx.categoria }} • {{ formatDate(tx.data_hora) }}</p>
            </div>
            <span [class]="'font-bold text-sm ' + (tx.type === 'expense' ? 'text-red-400' : 'text-emerald-400')">
              {{ tx.type === 'expense' ? '-' : '+' }} R$ {{ tx.valor | number:'1.2-2' }}
            </span>
          </div>
        }
      }
    </div>
  </div>
</div>
  `
})
export class RevisarExtratoComponent implements OnInit {
  @Input() userId = '';
  private expensesService = inject(ExpensesService);
  private incomeService = inject(IncomeService);

  expenses = signal<any[]>([]);
  incomes = signal<any[]>([]);
  isLoading = signal(true);

  totalExpenses = computed(() => this.expenses().reduce((acc, e) => acc + Number(e.valor), 0));
  totalIncome = computed(() => this.incomes().reduce((acc, i) => acc + Number(i.valor), 0));

  allTransactions = computed(() => {
    const exp = this.expenses().map(e => ({
      ...e, type: 'expense',
      icon: this.getCatIcon(e.categoria),
      categoria: this.getCatLabel(e.categoria),
      data_hora: e.data_hora
    }));
    const inc = this.incomes().map(i => ({
      ...i, type: 'income', icon: '💰',
      categoria: i.fonte || 'Renda',
      data_hora: i.data_recebimento || i.created_at
    }));
    return [...exp, ...inc].sort((a, b) => new Date(b.data_hora).getTime() - new Date(a.data_hora).getTime());
  });

  async ngOnInit() {
    if (!this.userId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    const [exp, inc] = await Promise.all([
      this.expensesService.fetchDailyExpenses(this.userId, 'mes'),
      this.incomeService.fetchMonthlyIncome(this.userId)
    ]);
    this.expenses.set(exp);
    this.incomes.set(inc);
    this.isLoading.set(false);
  }

  getCatLabel(catId: string) {
    return EXPENSE_CATEGORIES.find(c => c.id === catId)?.label || catId;
  }

  getCatIcon(catId: string) {
    const icons: Record<string, string> = {
      moradia: '🏠', alimentacao: '🍽', transporte: '🚗', saude: '❤️',
      educacao: '🎓', compras: '🛍', lazer: '🎉', pessoal: '👤',
      filhos: '👶', caridade: '🤝', projetos: '💼', investimento: '🐷', outros: '📦'
    };
    return icons[catId] || '📦';
  }

  formatDate(dateStr: string) {
    return new Date(dateStr).toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  }
}
