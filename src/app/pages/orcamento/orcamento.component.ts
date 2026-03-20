import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { WeeklyBudgetComponent } from '../../components/weekly-budget/weekly-budget.component';

@Component({
  selector: 'app-orcamento',
  standalone: true,
  imports: [CommonModule, WeeklyBudgetComponent],
  template: `
<div class="space-y-6 max-w-4xl mx-auto">
  <div class="flex flex-col gap-2">
    <h1 class="text-3xl font-bold tracking-tight">Orçamento Mensal</h1>
    <p class="text-[var(--muted-foreground)]">Acompanhe seus limites de gastos por categoria e recalibre seu planejamento semanalmente.</p>
  </div>
  <div class="grid grid-cols-1">
    <app-weekly-budget [userId]="userId"></app-weekly-budget>
  </div>
</div>
  `
})
export class OrcamentoComponent {
  @Input() userId = '';
}
