import { Component, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';

@Component({
  selector: 'app-investments',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './investments.component.html',
  styleUrl: './investments.component.scss'
})
export class InvestmentsComponent implements OnInit {
  investments = signal([
    { name: 'Tesouro Selic 2029', type: 'Renda Fixa', value: 12500, yield: 0.85, color: 'text-emerald-500' },
    { name: 'Ações WEGE3', type: 'Renda Variável', value: 4200, yield: 1.2, color: 'text-emerald-500' },
    { name: 'FII HGLG11', type: 'Imobiliário', value: 3100, yield: -0.2, color: 'text-rose-500' }
  ]);

  ngOnInit() {}
}
