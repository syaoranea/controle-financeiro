import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import { UserStateService } from '../services/user-state.service';

interface NavItem {
  icon: string;
  label: string;
  route: string;
}

const NAV_ITEMS: NavItem[] = [
  { icon: '🏠', label: 'Visão Geral', route: 'dashboard' },
  { icon: '💳', label: 'Registrar Gasto', route: 'registrar-gasto' },
  { icon: '📋', label: 'Revisar Extrato', route: 'revisar-extrato' },
  { icon: '🥧', label: 'Orçamento', route: 'orcamento' },
  { icon: '📈', label: 'Investimentos', route: 'investimentos' },
  { icon: '💰', label: 'Dívidas Ativas', route: 'dividas' },
  { icon: '🎯', label: 'Metas e Estratégia', route: 'metas' },
  { icon: '📊', label: 'Relatórios', route: 'relatorios' },
];

@Component({
  selector: 'app-shell',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet],
  template: `
<div class="flex min-h-screen bg-[var(--background)] text-[var(--foreground)]">
  <!-- Sidebar -->
  <aside class="w-64 border-r border-[var(--border)] bg-[var(--card)]/30 hidden md:flex flex-col h-screen sticky top-0 shrink-0">
    <!-- Logo -->
    <div class="p-6">
      <a [routerLink]="['dashboard']"
        class="text-xl font-bold tracking-tight flex items-center gap-2 hover:opacity-80 transition-opacity">
        <div class="p-2 bg-[var(--primary)]/20 rounded-lg">
          <span class="text-lg">💳</span>
        </div>
        Controle
      </a>
    </div>

    <!-- Nav Items -->
    <nav class="flex-1 px-4 space-y-1">
      @for (item of navItems; track item.route) {
        <a [routerLink]="[item.route]" routerLinkActive="!bg-[var(--primary)]/10 !text-[var(--primary)]"
          class="w-full flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm font-medium transition-all text-[var(--muted-foreground)] hover:text-[var(--foreground)] hover:bg-[var(--accent)]/50">
          <span class="text-base leading-none">{{ item.icon }}</span>
          {{ item.label }}
        </a>
      }
    </nav>

    <!-- User Card -->
    <div class="p-4 m-4 rounded-xl bg-gradient-to-br from-[var(--primary)]/20 to-transparent border border-[var(--primary)]/20">
      <div class="flex items-center gap-3">
        <div class="h-9 w-9 rounded-full bg-[var(--primary)] flex items-center justify-center text-white font-bold shadow-lg text-sm">
          {{ userInitial() }}
        </div>
        <div>
          <p class="text-sm font-semibold">Sua Conta</p>
          <p class="text-xs text-[var(--muted-foreground)] truncate max-w-[100px]">Ativo no App</p>
        </div>
      </div>
    </div>
  </aside>

  <!-- Mobile top nav -->
  <div class="md:hidden fixed top-0 left-0 right-0 z-50 flex items-center gap-2 overflow-x-auto p-3 bg-[var(--background)]/95 backdrop-blur border-b border-[var(--border)]">
    @for (item of navItems; track item.route) {
      <a [routerLink]="[item.route]" routerLinkActive="bg-[var(--primary)]/10 text-[var(--primary)]"
        class="flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium whitespace-nowrap text-[var(--muted-foreground)] hover:bg-[var(--accent)]/50 transition-all shrink-0">
        <span>{{ item.icon }}</span>{{ item.label }}
      </a>
    }
  </div>

  <!-- Main Content -->
  <div class="flex-1 flex flex-col min-h-screen overflow-hidden">
    <main class="flex-1 overflow-y-auto p-4 md:p-8 lg:p-10 mt-12 md:mt-0">
      <router-outlet></router-outlet>
    </main>
  </div>
</div>
  `,
  styles: [`
    :host { display: block; width: 100%; min-height: 100vh; }
  `]
})
export class ShellComponent implements OnInit {
  private userState = inject(UserStateService);

  navItems = NAV_ITEMS;
  userInitial = signal('U');

  ngOnInit() {
    const uid = this.userState.userId();
    if (uid) {
      this.userInitial.set(uid.charAt(0).toUpperCase());
    }
  }
}
