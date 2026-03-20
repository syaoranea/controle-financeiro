import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { DailyExpenseComponent } from '../../components/daily-expense/daily-expense.component';

@Component({
  selector: 'app-registrar-gasto',
  standalone: true,
  imports: [CommonModule, DailyExpenseComponent],
  template: `
<div class="space-y-6 max-w-4xl mx-auto">
  <div class="flex flex-col gap-2">
    <h1 class="text-3xl font-bold tracking-tight">Registrar Gasto</h1>
    <p class="text-[var(--muted-foreground)]">Adicione suas despesas diárias para manter o controle total do seu orçamento.</p>
  </div>
  <div class="grid grid-cols-1">
    <app-daily-expense [userId]="userId"></app-daily-expense>
  </div>
</div>
  `
})
export class RegistrarGastoComponent {
  @Input() userId = '';
}
