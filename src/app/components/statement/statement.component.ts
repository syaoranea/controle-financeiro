import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FinanceService, Transaction } from '../../finance.service';
import { EXPENSE_CATEGORIES } from '../../categories';

@Component({
  selector: 'app-statement',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './statement.component.html',
  styleUrl: './statement.component.scss'
})
export class StatementComponent implements OnInit {
  private financeService = inject(FinanceService);

  transactions = toSignal(this.financeService.transactions$, { initialValue: [] as Transaction[] });
  categories = EXPENSE_CATEGORIES;

  async ngOnInit() {
    await this.financeService.loadTransactions();
  }

  getCategoryIcon(catId: string) {
    return this.categories.find(c => c.id === catId)?.icon || '📦';
  }

  getCategoryLabel(catId: string) {
    return this.categories.find(c => c.id === catId)?.label || 'Outros';
  }

  async deleteTransaction(sk: string) {
    if (confirm('Deseja realmente excluir esta transação?')) {
      await this.financeService.deleteTransaction(sk);
    }
  }
}
