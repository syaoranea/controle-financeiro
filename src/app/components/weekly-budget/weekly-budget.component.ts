import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { BudgetService, BudgetWithExpenses } from '../../services/budget.service';
import { IncomeService } from '../../services/income.service';
import { EXPENSE_CATEGORIES } from '../../categories';

@Component({
  selector: 'app-weekly-budget',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './weekly-budget.component.html',
  styleUrl: './weekly-budget.component.scss'
})
export class WeeklyBudgetComponent implements OnInit {
  @Input() userId = '';

  private budgetService = inject(BudgetService);
  private incomeService = inject(IncomeService);

  categories = signal<BudgetWithExpenses[]>([]);
  totalDespesasGlobal = signal(0);
  totalRendaGlobal = signal(0);
  isLoading = signal(true);
  isAdding = signal(false);
  editingId = signal<string | null>(null);
  isSubmitting = signal(false);
  showDeleteDialog = signal(false);

  formName = signal(EXPENSE_CATEGORIES[0].id);
  formColor = signal(EXPENSE_CATEGORIES[0].bg?.replace('/10', '') || 'bg-gray-500');
  formLimit = signal('');

  readonly EXPENSE_CATEGORIES = EXPENSE_CATEGORIES;

  totalSpent = () => this.categories().reduce((acc, c) => acc + Number(c.spent), 0);
  totalLimit = () => this.categories().reduce((acc, c) => acc + Number(c.limite_mensal), 0);
  available = () => this.totalLimit() - this.totalSpent();
  saldoGlobal = () => this.totalRendaGlobal() - this.totalDespesasGlobal();

  async ngOnInit() { await this.loadData(); }

  async loadData() {
    if (!this.userId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    const [budgetData, incomes] = await Promise.all([
      this.budgetService.fetchMonthlyBudgetOverview(this.userId),
      this.incomeService.fetchMonthlyIncome(this.userId)
    ]);
    this.categories.set(budgetData.categories);
    this.totalDespesasGlobal.set(budgetData.totalDespesas);
    this.totalRendaGlobal.set(incomes.reduce((acc, i) => acc + Number(i.valor), 0));
    this.isLoading.set(false);
  }

  async handleSubmit() {
    if (!this.userId) return;
    const parsed = parseFloat(this.formLimit().replace(',', '.'));
    if (isNaN(parsed) || parsed <= 0) { alert('Preencha um limite válido.'); return; }
    this.isSubmitting.set(true);
    try {
      if (this.editingId()) {
        await this.budgetService.updateCategory(this.editingId()!, parsed, this.formName());
      } else {
        await this.budgetService.addCategory(this.userId, { nome: this.formName(), limite_mensal: parsed, cor: this.formColor() });
      }
      this.isAdding.set(false);
      this.editingId.set(null);
      this.formLimit.set('');
      await this.loadData();
    } catch (e) { alert('Erro ao salvar categoria.'); }
    finally { this.isSubmitting.set(false); }
  }

  async confirmDelete() {
    if (!this.editingId()) return;
    this.showDeleteDialog.set(false);
    this.isSubmitting.set(true);
    try {
      await this.budgetService.deleteCategory(this.editingId()!);
      this.isAdding.set(false);
      this.editingId.set(null);
      this.formLimit.set('');
      await this.loadData();
    } catch (e) { alert('Erro ao excluir.'); }
    finally { this.isSubmitting.set(false); }
  }

  startEdit(cat: BudgetWithExpenses) {
    this.editingId.set(cat.id);
    const source = EXPENSE_CATEGORIES.find(c => c.id === cat.nome || c.label === cat.nome);
    this.formName.set(source ? source.id : cat.nome);
    if (source) this.formColor.set(source.bg?.replace('/10', '') || 'bg-gray-500');
    this.formLimit.set(cat.limite_mensal.toString());
    this.isAdding.set(true);
  }

  onCategoryChange(id: string) {
    this.formName.set(id);
    const cat = EXPENSE_CATEGORIES.find(c => c.id === id);
    if (cat) this.formColor.set(cat.bg?.replace('/10', '') || 'bg-gray-500');
  }

  getDisplayLabel(cat: BudgetWithExpenses) {
    const source = EXPENSE_CATEGORIES.find(c => c.id === cat.nome);
    return source ? source.label : cat.nome;
  }

  getBarPercentage(cat: BudgetWithExpenses) {
    return Math.min((cat.spent / cat.limite_mensal) * 100, 100);
  }

  isOver(cat: BudgetWithExpenses) {
    return cat.spent > cat.limite_mensal;
  }
}
