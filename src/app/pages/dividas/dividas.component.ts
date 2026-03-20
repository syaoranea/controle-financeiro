import { Component, Input, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { DebtsService, Debt } from '../../services/debts-goals.service';

@Component({
  selector: 'app-dividas',
  standalone: true,
  imports: [CommonModule, FormsModule],
  template: `
<div class="space-y-6 max-w-4xl mx-auto">
  <div class="flex flex-col gap-2">
    <h1 class="text-3xl font-bold tracking-tight">Dívidas Ativas</h1>
    <p class="text-[var(--muted-foreground)]">No controle da situação. Cadastre e acompanhe a amortização das suas dívidas.</p>
  </div>

  <div class="card border border-[var(--border)] rounded-xl overflow-hidden">
    <div class="p-6 border-b border-[var(--border)]">
      <h3 class="text-xl font-bold flex items-center gap-2">💰 Gerenciar Dívidas</h3>
      <p class="text-sm text-[var(--muted-foreground)] mt-1">Registre suas dívidas e acompanhe o progresso de pagamento.</p>
    </div>
    <div class="p-6 space-y-6">
      <!-- Add Debt Form -->
      <form (ngSubmit)="handleAdd()" class="grid grid-cols-1 sm:grid-cols-2 gap-4 p-4 bg-[var(--accent)]/10 rounded-xl border border-[var(--border)]">
        <div class="space-y-1">
          <label class="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest">Nome da Dívida</label>
          <input [(ngModel)]="nomeDivida" name="nome" placeholder="Ex: Cartão de Crédito..." class="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--primary)]/50 outline-none" />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest">Valor Total (R$)</label>
          <input [(ngModel)]="valorTotal" name="valor" type="number" step="0.01" placeholder="0,00" class="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--primary)]/50 outline-none" />
        </div>
        <div class="space-y-1">
          <label class="text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest">Parcelas Restantes</label>
          <input [(ngModel)]="parcelas" name="parcelas" type="number" placeholder="12" class="w-full bg-[var(--background)] border border-[var(--border)] rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-[var(--primary)]/50 outline-none" />
        </div>
        <div class="flex items-end">
          <button type="submit" [disabled]="isSubmitting()" class="w-full py-2.5 bg-[var(--primary)] text-[var(--primary-foreground)] rounded-lg text-sm font-bold hover:opacity-90 transition-opacity disabled:opacity-50">
            {{ isSubmitting() ? 'Adicionando...' : '+ Adicionar Dívida' }}
          </button>
        </div>
      </form>

      <!-- Debts List -->
      <div class="space-y-3">
        @if (isLoading()) {
          <div class="flex justify-center py-6"><span class="animate-spin text-2xl">⟳</span></div>
        } @else if (debts().length === 0) {
          <div class="text-center py-10 text-[var(--muted-foreground)]">
            <p class="text-2xl mb-2">🎉</p>
            <p class="font-semibold">Sem dívidas registradas!</p>
            <p class="text-sm">Parabéns pela saúde financeira.</p>
          </div>
        } @else {
          <div class="overflow-hidden rounded-xl border border-[var(--border)]">
            <div class="grid grid-cols-12 px-4 py-2.5 bg-[var(--accent)]/20 text-xs font-bold text-[var(--muted-foreground)] uppercase tracking-widest">
              <span class="col-span-5">Nome</span>
              <span class="col-span-3 text-right">Valor Total</span>
              <span class="col-span-2 text-center">Parcelas</span>
              <span class="col-span-2 text-right">Ação</span>
            </div>
            @for (debt of debts(); track debt.id) {
              <div class="grid grid-cols-12 px-4 py-3.5 border-t border-[var(--border)] items-center hover:bg-[var(--accent)]/10 transition-colors">
                <div class="col-span-5 flex items-center gap-3">
                  <span class="text-xl shrink-0">💳</span>
                  <span class="font-semibold text-sm truncate">{{ debt.nome }}</span>
                </div>
                <span class="col-span-3 text-right font-bold text-red-400 text-sm">R$ {{ debt.valor_total | number:'1.2-2' }}</span>
                <span class="col-span-2 text-center text-sm text-[var(--muted-foreground)]">{{ debt.parcelas_restantes ?? '–' }}</span>
                <div class="col-span-2 flex justify-end">
                  <button (click)="handleDelete(debt.id)" class="p-1.5 text-[var(--muted-foreground)] hover:text-red-400 hover:bg-red-500/10 rounded transition-colors text-xs">✕</button>
                </div>
              </div>
            }
          </div>
        }
      </div>
    </div>
  </div>
</div>
  `
})
export class DividasComponent implements OnInit {
  @Input() userId = '';
  private debtsService = inject(DebtsService);

  debts = signal<Debt[]>([]);
  isLoading = signal(true);
  isSubmitting = signal(false);
  nomeDivida = '';
  valorTotal = '';
  parcelas = '';

  async ngOnInit() {
    if (!this.userId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    this.debts.set(await this.debtsService.fetchDebts(this.userId));
    this.isLoading.set(false);
  }

  async handleAdd() {
    if (!this.nomeDivida || !this.valorTotal || !this.userId) return;
    this.isSubmitting.set(true);
    await this.debtsService.addDebt(this.userId, {
      nome: this.nomeDivida,
      valor_total: parseFloat(this.valorTotal),
      valor_parcela: null,
      parcelas_restantes: this.parcelas ? parseInt(this.parcelas) : null
    });
    // Refetch after add to get the full object with id
    this.debts.set(await this.debtsService.fetchDebts(this.userId));
    this.nomeDivida = '';
    this.valorTotal = '';
    this.parcelas = '';
    this.isSubmitting.set(false);
  }

  async handleDelete(id: string) {
    await this.debtsService.deleteDebt(id);
    this.debts.update(prev => prev.filter(d => d.id !== id));
  }
}
