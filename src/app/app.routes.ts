import { Routes } from '@angular/router';
import { ShellComponent } from './shell/shell.component';

export const routes: Routes = [
  {
    path: '',
    component: ShellComponent,
    children: [
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' },
      {
        path: 'dashboard',
        loadComponent: () => import('./pages/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      {
        path: 'registrar-gasto',
        loadComponent: () => import('./pages/registrar-gasto/registrar-gasto.component').then(m => m.RegistrarGastoComponent)
      },
      {
        path: 'revisar-extrato',
        loadComponent: () => import('./pages/revisar-extrato/revisar-extrato.component').then(m => m.RevisarExtratoComponent)
      },
      {
        path: 'orcamento',
        loadComponent: () => import('./pages/orcamento/orcamento.component').then(m => m.OrcamentoComponent)
      },
      {
        path: 'investimentos',
        loadComponent: () => import('./pages/investimentos/investimentos.component').then(m => m.InvestimentosComponent)
      },
      {
        path: 'dividas',
        loadComponent: () => import('./pages/dividas/dividas.component').then(m => m.DividasComponent)
      },
      {
        path: 'metas',
        loadComponent: () => import('./pages/metas/metas.component').then(m => m.MetasComponent)
      },
      {
        path: 'relatorios',
        loadComponent: () => import('./pages/relatorios/relatorios.component').then(m => m.RelatoriosComponent)
      }
    ]
  },
  { path: '**', redirectTo: '' }
];
