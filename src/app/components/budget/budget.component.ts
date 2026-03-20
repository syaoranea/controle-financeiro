import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-budget',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './budget.component.html',
  styleUrl: './budget.component.scss'
})
export class BudgetComponent implements OnInit {
  // Placeholder for simple conversion
  budgets = signal([
    { category: 'Alimentação', limit: 1500, spent: 840, color: 'bg-orange-500' },
    { category: 'Transporte', limit: 800, spent: 120, color: 'bg-sky-500' },
    { category: 'Lazer', limit: 400, spent: 350, color: 'bg-rose-500' }
  ]);

  ngOnInit() {}

  getPercentage(spent: number, limit: number) {
    return Math.min((spent / limit) * 100, 100);
  }
}
