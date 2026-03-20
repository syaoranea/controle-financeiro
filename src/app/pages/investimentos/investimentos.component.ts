import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { MonthlyInvestmentsComponent } from '../../components/monthly-investments/monthly-investments.component';
import { StrategicReviewComponent } from '../../components/strategic-review/strategic-review.component';

@Component({
  selector: 'app-investimentos',
  standalone: true,
  imports: [CommonModule, MonthlyInvestmentsComponent, StrategicReviewComponent],
  template: `
<div class="space-y-6 max-w-5xl mx-auto">
  <div class="flex flex-col gap-2">
    <h1 class="text-3xl font-bold tracking-tight">Investimentos</h1>
    <p class="text-[var(--muted-foreground)]">Construa riqueza com consistência acompanhando suas transferências automáticas e reservas.</p>
  </div>
  <div class="grid grid-cols-1 gap-6">
    <app-monthly-investments [userId]="userId"></app-monthly-investments>
  </div>
  <div class="mt-2">
    <app-strategic-review [userId]="userId"></app-strategic-review>
  </div>
</div>
  `
})
export class InvestimentosComponent {
  @Input() userId = '';
}
