import { Component, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { StrategicReviewComponent } from '../../components/strategic-review/strategic-review.component';

@Component({
  selector: 'app-metas',
  standalone: true,
  imports: [CommonModule, StrategicReviewComponent],
  template: `
<div class="space-y-6 max-w-5xl mx-auto">
  <div class="flex flex-col gap-2">
    <h1 class="text-3xl font-bold tracking-tight">Metas e Estratégia</h1>
    <p class="text-[var(--muted-foreground)]">Avalie a evolução do seu patrimônio, gerencie dívidas e defina suas metas para o próximo mês.</p>
  </div>
  <div class="grid grid-cols-1 gap-6">
    <app-strategic-review [userId]="userId"></app-strategic-review>
  </div>
</div>
  `
})
export class MetasComponent {
  @Input() userId = '';
}
