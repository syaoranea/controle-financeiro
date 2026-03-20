import { Component, OnInit, inject, signal, computed, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ExpensesService, Expense } from '../../services/expenses.service';
import { EXPENSE_CATEGORIES } from '../../categories';

@Component({
  selector: 'app-daily-expense',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './daily-expense.component.html',
  styleUrl: './daily-expense.component.scss'
})
export class DailyExpenseComponent implements OnInit {
  private expensesService = inject(ExpensesService);

  @Input() userId = '';

  amount = signal('');
  description = signal('');
  activeCategory = signal(EXPENSE_CATEGORIES[1].id);
  activeSubcategory = signal(EXPENSE_CATEGORIES[1].subcategories[0]?.id || '');

  expenses = signal<Expense[]>([]);
  isLoading = signal(true);
  isSubmitting = signal(false);
  editingId = signal<string | null>(null);
  expenseToDelete = signal<{ id: string; descricao: string } | null>(null);
  timeFilter = signal('hoje');

  readonly CATEGORIES = EXPENSE_CATEGORIES;

  subcategories = computed(() =>
    EXPENSE_CATEGORIES.find(c => c.id === this.activeCategory())?.subcategories || []
  );

  totalPeriod = computed(() =>
    this.expenses().reduce((acc, e) => acc + Number(e.valor), 0)
  );

  async ngOnInit() {
    await this.loadExpenses();
  }

  async loadExpenses() {
    if (!this.userId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    const data = await this.expensesService.fetchDailyExpenses(this.userId, this.timeFilter());
    this.expenses.set(data);
    this.isLoading.set(false);
  }

  async onFilterChange(filter: string) {
    this.timeFilter.set(filter);
    await this.loadExpenses();
  }

  async handleSubmit() {
    if (!this.userId || !this.amount() || parseFloat(this.amount()) <= 0 || !this.description()) return;
    this.isSubmitting.set(true);
    try {
      if (this.editingId()) {
        await this.expensesService.updateExpense(this.editingId()!, {
          valor: parseFloat(this.amount()),
          descricao: this.description(),
          categoria: this.activeCategory(),
          subcategoria: this.activeSubcategory()
        });
      } else {
        await this.expensesService.addExpense(this.userId, {
          valor: parseFloat(this.amount()),
          descricao: this.description(),
          categoria: this.activeCategory(),
          subcategoria: this.activeSubcategory()
        });
      }
      this.cancelEdit();
      await this.loadExpenses();
    } catch (e) {
      console.error(e);
      alert('Erro ao salvar a despesa.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  async confirmDelete() {
    const toDelete = this.expenseToDelete();
    if (!toDelete) return;
    this.expenseToDelete.set(null);
    this.expenses.update(arr => arr.filter(e => e.id !== toDelete.id));
    try {
      await this.expensesService.deleteExpense(toDelete.id);
      if (this.editingId() === toDelete.id) this.cancelEdit();
      await this.loadExpenses();
    } catch (e) {
      alert('Erro ao excluir a despesa.');
      await this.loadExpenses();
    }
  }

  handleEdit(expense: Expense) {
    this.editingId.set(expense.id);
    this.amount.set(expense.valor.toString());
    this.description.set(expense.descricao);
    this.activeCategory.set(expense.categoria);
    if (expense.subcategoria) {
      this.activeSubcategory.set(expense.subcategoria);
    } else {
      const cat = EXPENSE_CATEGORIES.find(c => c.id === expense.categoria);
      if (cat && cat.subcategories.length > 0) {
        this.activeSubcategory.set(cat.subcategories[0].id);
      }
    }
  }

  cancelEdit() {
    this.editingId.set(null);
    this.amount.set('');
    this.description.set('');
  }

  onCategoryChange(catId: string) {
    this.activeCategory.set(catId);
    const newCat = EXPENSE_CATEGORIES.find(c => c.id === catId);
    if (newCat && newCat.subcategories.length > 0) {
      this.activeSubcategory.set(newCat.subcategories[0].id);
    }
  }

  private iconEmojiMap: Record<string, string> = {
    'home': '🏠', 'coffee': '🍽', 'car': '🚗', 'heart': '❤️', 'graduation-cap': '🎓',
    'shopping-bag': '🛍', 'party-popper': '🎉', 'user': '👤', 'baby': '👶',
    'heart-handshake': '🤝', 'briefcase': '💼', 'piggy-bank': '🐷', 'box': '📦'
  };

  getCatInfo(catId: string) {
    return EXPENSE_CATEGORIES.find(c => c.id === catId) || EXPENSE_CATEGORIES[EXPENSE_CATEGORIES.length - 1];
  }

  getCatIcon(catId: string) {
    return this.getCatInfo(catId).icon || '💰';
  }

  getSubcatLabel(expense: Expense) {
    const cat = this.getCatInfo(expense.categoria);
    const sub = cat?.subcategories.find((s: any) => s.id === expense.subcategoria);
    return (sub as any)?.label || expense.subcategoria || '';
  }

  formatTime(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
  }
}
