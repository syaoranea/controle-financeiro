import { Component, OnInit, inject, signal, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { InvestmentsService, Investment } from '../../services/investments.service';

const investmentTypes = [
  { id: 'CDB', label: 'CDB/Renda Fixa', color: 'text-blue-400', bg: 'bg-blue-500/20' },
  { id: 'Tesouro', label: 'Tesouro Direto', color: 'text-teal-400', bg: 'bg-teal-500/20' },
  { id: 'FII', label: 'Fundos Imob.', color: 'text-purple-400', bg: 'bg-purple-500/20' },
  { id: 'Acoes', label: 'Ações', color: 'text-emerald-400', bg: 'bg-emerald-500/20' },
  { id: 'Cofrinho', label: 'Cofrinho', color: 'text-pink-400', bg: 'bg-pink-500/20' },
  { id: 'ContaCorrente', label: 'Conta Corrente', color: 'text-zinc-400', bg: 'bg-zinc-500/20' },
  { id: 'Cripto', label: 'Criptomoeda', color: 'text-orange-400', bg: 'bg-orange-500/20' },
  { id: 'Previdencia', label: 'Previdência', color: 'text-indigo-400', bg: 'bg-indigo-500/20' },
  { id: 'FundoInvestimento', label: 'Fundo de Invest.', color: 'text-sky-400', bg: 'bg-sky-500/20' },
  { id: 'FGTS', label: 'FGTS', color: 'text-yellow-400', bg: 'bg-yellow-500/20' },
];

@Component({
  selector: 'app-monthly-investments',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './monthly-investments.component.html',
  styleUrl: './monthly-investments.component.scss'
})
export class MonthlyInvestmentsComponent implements OnInit {
  @Input() userId = '';
  @Input() limit?: number;

  private investmentsService = inject(InvestmentsService);

  amount = signal('');
  name = signal('');
  activeType = signal('CDB');
  isAdding = signal(false);
  editingId = signal<string | null>(null);
  editValue = signal('');
  deleteModalOpen = signal<string | null>(null);

  investments = signal<Investment[]>([]);
  isLoading = signal(true);
  isSubmitting = signal(false);

  readonly investmentTypes = investmentTypes;

  totalAplicado = () => this.investments().reduce((acc, i) => acc + Number(i.valor_aplicado), 0);
  saldoAtual = () => this.investments().reduce((acc, i) => acc + Number(i.valor_atual), 0);
  overallYield = () => this.totalAplicado() > 0 ? ((this.saldoAtual() / this.totalAplicado()) - 1) * 100 : 0;
  isOverallPositive = () => this.overallYield() >= 0;

  async ngOnInit() { await this.loadInvestments(); }

  async loadInvestments() {
    if (!this.userId) { this.isLoading.set(false); return; }
    this.isLoading.set(true);
    const data = await this.investmentsService.fetchMonthlyInvestments(this.userId);
    this.investments.set(data);
    if (data.length > 0) {
      await this.investmentsService.savePatrimonyHistory(this.userId, this.saldoAtual());
    }
    this.isLoading.set(false);
  }

  async handleSubmit() {
    const parsed = parseFloat(this.amount().replace(',', '.'));
    if (!this.userId || isNaN(parsed) || parsed <= 0 || !this.name()) { alert('Preencha corretamente o nome e um valor maior que zero.'); return; }
    this.isSubmitting.set(true);
    try {
      await this.investmentsService.addInvestment(this.userId, { tipo: this.activeType(), nome: this.name(), valor_aplicado: parsed });
      this.amount.set(''); this.name.set(''); this.isAdding.set(false);
      await this.loadInvestments();
    } catch (e) { alert('Erro ao salvar o aporte.'); }
    finally { this.isSubmitting.set(false); }
  }

  async handleUpdateValue(id: string) {
    const newValor = parseFloat(this.editValue().replace(',', '.'));
    if (isNaN(newValor) || newValor < 0) { alert('Valor inválido.'); return; }
    await this.investmentsService.updateInvestmentValue(id, newValor);
    await this.loadInvestments();
    this.editingId.set(null);
  }

  async deleteInvestment(id: string) {
    await this.investmentsService.deleteInvestment(id);
    await this.loadInvestments();
    this.deleteModalOpen.set(null);
    this.editingId.set(null);
  }

  getTypeInfo(tipo: string) {
    return investmentTypes.find(t => t.id === tipo) || investmentTypes[0];
  }

  getYield(inv: Investment) {
    return ((Number(inv.valor_atual) / Number(inv.valor_aplicado)) - 1) * 100;
  }

  getTypeLabel(tipo: string) {
    return tipo === 'Acoes' ? 'AÇÕES' : tipo.substring(0, 4);
  }
}
