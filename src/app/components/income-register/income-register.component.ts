import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { IncomeService, Income } from '../../services/income.service';

const incomeCategories = [
  { id: 'salario', icon: '💼', label: 'Salário', color: 'text-emerald-400', bg: 'bg-emerald-500/10' },
  { id: 'freelance', icon: '💻', label: 'Freelance', color: 'text-blue-400', bg: 'bg-blue-500/10' },
  { id: 'rendimentos', icon: '📈', label: 'Rend.', color: 'text-teal-400', bg: 'bg-teal-500/10' },
  { id: 'vendas', icon: '🛒', label: 'Vendas', color: 'text-orange-400', bg: 'bg-orange-500/10' },
  { id: 'reembolso', icon: '🔄', label: 'Reembolso', color: 'text-rose-400', bg: 'bg-rose-500/10' },
  { id: 'vale_refeicao', icon: '🍽', label: 'Vale Refeição', color: 'text-amber-400', bg: 'bg-amber-500/10' },
  { id: 'pensao', icon: '❤', label: 'Pensão', color: 'text-pink-400', bg: 'bg-pink-500/10' },
  { id: 'bonus', icon: '🎁', label: 'Bônus', color: 'text-purple-400', bg: 'bg-purple-500/10' },
  { id: 'aluguel', icon: '🏠', label: 'Aluguel', color: 'text-indigo-400', bg: 'bg-indigo-500/10' },
  { id: 'outros', icon: '👛', label: 'Outros', color: 'text-zinc-400', bg: 'bg-zinc-500/10' },
];

@Component({
  selector: 'app-income-register',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './income-register.component.html',
  styleUrl: './income-register.component.scss'
})
export class IncomeRegisterComponent implements OnInit {
  @Input() userId = '';
  @Input() limit?: number;

  private incomeService = inject(IncomeService);

  amount = signal('');
  description = signal('');
  activeCategory = signal('salario');

  incomes = signal<Income[]>([]);
  isLoading = signal(true);
  isSubmitting = signal(false);

  readonly incomeCategories = incomeCategories;

  totalMes = () => this.incomes().reduce((acc, i) => acc + Number(i.valor), 0);

  async ngOnInit() {
    await this.loadIncomes();
  }

  async loadIncomes() {
    if (!this.userId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    this.incomes.set(await this.incomeService.fetchMonthlyIncome(this.userId));
    this.isLoading.set(false);
  }

  async handleSubmit() {
    const parsed = parseFloat(this.amount().replace(',', '.'));
    if (!this.userId || isNaN(parsed) || parsed <= 0 || !this.description()) return;
    this.isSubmitting.set(true);
    try {
      await this.incomeService.addIncome(this.userId, {
        valor: parsed, descricao: this.description(), origem: this.activeCategory()
      });
      this.amount.set('');
      this.description.set('');
      await this.loadIncomes();
    } catch (e) {
      alert('Erro ao registrar a renda.');
    } finally {
      this.isSubmitting.set(false);
    }
  }

  getCatInfo(origem: string) {
    return incomeCategories.find(c => c.id === origem) || incomeCategories[incomeCategories.length - 1];
  }

  formatDate(dateStr: string) {
    const d = new Date(dateStr);
    return d.toLocaleDateString('pt-BR', { day: '2-digit', month: 'short' });
  }
}
