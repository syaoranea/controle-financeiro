import { Component, Input, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ExpensesService } from '../../services/expenses.service';
import { IncomeService } from '../../services/income.service';
import { DebtsService } from '../../services/debts-goals.service';
import { EXPENSE_CATEGORIES } from '../../categories';

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [CommonModule],
  template: `
<div class="space-y-6 max-w-7xl mx-auto">
  <div class="flex items-center gap-3">
    <div>
      <h1 class="text-3xl font-bold tracking-tight flex items-center gap-2">📊 Relatórios Inteligentes</h1>
      <p class="text-[var(--muted-foreground)] mt-1 text-sm">Acompanhe o desempenho das suas finanças.</p>
    </div>
  </div>

  @if (isLoading()) {
    <div class="flex flex-col items-center justify-center py-20 gap-4">
      <span class="animate-spin text-4xl text-[var(--primary)]">⟳</span>
      <p class="text-sm font-medium text-[var(--muted-foreground)] animate-pulse">Processando dados e gerando gráficos...</p>
    </div>
  } @else {
    <!-- KPIs -->
    <div class="grid grid-cols-2 md:grid-cols-4 gap-4">
      <div class="card p-5 rounded-xl border border-[var(--border)]">
        <p class="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Total de Gastos</p>
        <p class="text-2xl font-black text-red-400">R$ {{ totalExpenses() | number:'1.0-0' }}</p>
        <p class="text-xs text-[var(--muted-foreground)] mt-1">{{ expenses().length }} transações</p>
      </div>
      <div class="card p-5 rounded-xl border border-[var(--border)]">
        <p class="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Total de Renda</p>
        <p class="text-2xl font-black text-emerald-400">R$ {{ totalIncome() | number:'1.0-0' }}</p>
        <p class="text-xs text-[var(--muted-foreground)] mt-1">{{ incomes().length }} entradas</p>
      </div>
      <div class="card p-5 rounded-xl border border-[var(--border)]">
        <p class="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Saldo Líquido</p>
        <p [class]="'text-2xl font-black ' + (saldo() >= 0 ? 'text-emerald-400' : 'text-red-400')">R$ {{ saldo() | number:'1.0-0' }}</p>
        <p class="text-xs text-[var(--muted-foreground)] mt-1">{{ saldo() >= 0 ? 'Positivo ✓' : 'Negativo ✗' }}</p>
      </div>
      <div class="card p-5 rounded-xl border border-[var(--border)]">
        <p class="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest mb-2">Total Dívidas</p>
        <p class="text-2xl font-black text-orange-400">R$ {{ totalDebts() | number:'1.0-0' }}</p>
        <p class="text-xs text-[var(--muted-foreground)] mt-1">{{ debts().length }} dívidas ativas</p>
      </div>
    </div>

    <!-- Gastos por Categoria -->
    <div class="card p-6 rounded-xl border border-[var(--border)]">
      <h3 class="font-bold text-lg mb-6">Gastos por Categoria</h3>
      <div class="space-y-3">
        @for (cat of topCategories(); track cat.id) {
          <div class="space-y-1.5">
            <div class="flex items-center justify-between text-sm">
              <div class="flex items-center gap-2">
                <span>{{ cat.icon }}</span>
                <span class="font-medium">{{ cat.label }}</span>
              </div>
              <div class="flex items-center gap-3">
                <span class="text-[var(--muted-foreground)]">{{ cat.count }} gastos</span>
                <span class="font-bold">R$ {{ cat.total | number:'1.0-0' }}</span>
                <span class="text-xs text-[var(--muted-foreground)] w-10 text-right">{{ cat.pct | number:'1.0-0' }}%</span>
              </div>
            </div>
            <div class="h-2 bg-[var(--accent)]/30 rounded-full overflow-hidden">
              <div class="h-full bg-[var(--primary)] rounded-full transition-all duration-700"
                [style.width.%]="cat.pct"></div>
            </div>
          </div>
        }
        @if (topCategories().length === 0) {
          <p class="text-center text-[var(--muted-foreground)] py-4">Sem dados para exibir.</p>
        }
      </div>
    </div>

    <!-- Gastos detalhados -->
    <div class="card rounded-xl border border-[var(--border)] overflow-hidden">
      <div class="p-6 border-b border-[var(--border)]">
        <h3 class="font-bold text-lg">Histórico Completo</h3>
        <p class="text-sm text-[var(--muted-foreground)] mt-1">Todos os gastos registrados.</p>
      </div>
      <div class="divide-y divide-[var(--border)] max-h-[400px] overflow-y-auto">
        @for (expense of expenses(); track expense.id) {
          <div class="flex items-center gap-4 px-6 py-3.5">
            <div class="w-9 h-9 rounded-xl bg-[var(--accent)]/20 flex items-center justify-center shrink-0">
              <span class="text-sm">{{ getCatIcon(expense.categoria) }}</span>
            </div>
            <div class="flex-1 min-w-0">
              <p class="font-medium text-sm truncate">{{ expense.descricao }}</p>
              <p class="text-xs text-[var(--muted-foreground)]">{{ getCatLabel(expense.categoria) }}</p>
            </div>
            <div class="text-right">
              <p class="font-bold text-red-400 text-sm">- R$ {{ expense.valor | number:'1.2-2' }}</p>
              <p class="text-xs text-[var(--muted-foreground)]">{{ formatDate(expense.data_hora) }}</p>
            </div>
          </div>
        }
        @if (expenses().length === 0) {
          <p class="text-center py-8 text-[var(--muted-foreground)]">Nenhum gasto registrado.</p>
        }
      </div>
    </div>
  }
</div>
  `
})
export class RelatoriosComponent implements OnInit {
  @Input() userId = '';
  private expensesService = inject(ExpensesService);
  private incomeService = inject(IncomeService);
  private debtsService = inject(DebtsService);

  expenses = signal<any[]>([]);
  incomes = signal<any[]>([]);
  debts = signal<any[]>([]);
  isLoading = signal(true);

  totalExpenses = computed(() => this.expenses().reduce((a, e) => a + Number(e.valor), 0));
  totalIncome = computed(() => this.incomes().reduce((a, i) => a + Number(i.valor), 0));
  totalDebts = computed(() => this.debts().reduce((a, d) => a + Number(d.valor_total), 0));
  saldo = computed(() => this.totalIncome() - this.totalExpenses());

  topCategories = computed(() => {
    const total = this.totalExpenses() || 1;
    const map = new Map<string, { total: number; count: number }>();
    for (const e of this.expenses()) {
      const prev = map.get(e.categoria) || { total: 0, count: 0 };
      map.set(e.categoria, { total: prev.total + Number(e.valor), count: prev.count + 1 });
    }
    return Array.from(map.entries())
      .map(([id, data]) => ({
        id, ...data,
        label: this.getCatLabel(id),
        icon: this.getCatIcon(id),
        pct: (data.total / total) * 100
      }))
      .sort((a, b) => b.total - a.total)
      .slice(0, 8);
  });

  async ngOnInit() {
    if (!this.userId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    const [exp, inc, deb] = await Promise.all([
      this.expensesService.fetchDailyExpenses(this.userId, 'todos'),
      this.incomeService.fetchMonthlyIncome(this.userId),
      this.debtsService.fetchDebts(this.userId)
    ]);
    this.expenses.set(exp);
    this.incomes.set(inc);
    this.debts.set(deb);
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
