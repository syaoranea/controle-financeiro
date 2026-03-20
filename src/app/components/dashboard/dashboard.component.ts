import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { toSignal } from '@angular/core/rxjs-interop';
import { FinanceService, Transaction } from '../../finance.service';
import { EXPENSE_CATEGORIES } from '../../categories';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './dashboard.component.html',
  styleUrl: './dashboard.component.scss'
})
export class DashboardComponent implements OnInit {
  private financeService = inject(FinanceService);

  transactions = toSignal(this.financeService.transactions$, { initialValue: [] as Transaction[] });
  
  totalExpenses = computed(() => {
    return this.transactions()
      .filter(t => t.transactionType === 'expense')
      .reduce((acc: number, curr: Transaction) => acc + (curr.amount || 0), 0);
  });

  totalIncomes = computed(() => {
    return this.transactions()
      .filter(t => t.transactionType === 'income')
      .reduce((acc: number, curr: Transaction) => acc + (curr.amount || 0), 0);
  });

  balance = computed(() => this.totalIncomes() - this.totalExpenses());

  async ngOnInit() {
    await this.financeService.loadTransactions();
  }
}
