import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DailyExpenseComponent } from '../../components/daily-expense/daily-expense.component';
import { IncomeRegisterComponent } from '../../components/income-register/income-register.component';
import { WeeklyBudgetComponent } from '../../components/weekly-budget/weekly-budget.component';
import { MonthlyInvestmentsComponent } from '../../components/monthly-investments/monthly-investments.component';
import { StrategicReviewComponent } from '../../components/strategic-review/strategic-review.component';

@Component({
  selector: 'app-dashboard',
  standalone: true,
  imports: [CommonModule, DailyExpenseComponent, IncomeRegisterComponent, WeeklyBudgetComponent, MonthlyInvestmentsComponent, StrategicReviewComponent],
  template: `
<div class="space-y-8 max-w-7xl mx-auto">
  <div class="flex flex-col gap-2">
    <h1 class="text-3xl font-bold tracking-tight">Dashboard</h1>
    <p class="text-[var(--muted-foreground)]">Bem-vindo de volta! Aqui está o resumo das suas metas de consistência financeira.</p>
  </div>
  <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
    <div class="lg:col-span-2">
      <app-daily-expense [userId]="userId"></app-daily-expense>
    </div>
    <div class="md:col-span-1 flex flex-col gap-6">
      <app-income-register [userId]="userId" [limit]="3"></app-income-register>
    </div>
    <div class="lg:col-span-2">
      <app-weekly-budget [userId]="userId"></app-weekly-budget>
    </div>
    <div class="md:col-span-1">
      <app-monthly-investments [userId]="userId" [limit]="7"></app-monthly-investments>
    </div>
    <div class="md:col-span-2 lg:col-span-3">
      <app-strategic-review [userId]="userId"></app-strategic-review>
    </div>
  </div>
</div>
  `
})
export class DashboardComponent {
  @Input() userId = '';
}
