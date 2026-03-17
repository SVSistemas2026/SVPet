import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { CalendarModule } from 'primeng/calendar';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { FinanceiroService } from '../../../../core/services/financeiro.service';
import { ResumoFinanceiroDto, TipoLancamento } from '../../../../core/models/financeiro.model';

@Component({
  selector: 'app-dashboard-financeiro',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, CalendarModule, ButtonModule, CardModule, TagModule, TableModule],
  template: `
    <div class="p-4">
      <div class="flex align-items-center justify-content-between mb-4">
        <h2 class="m-0">Dashboard Financeiro</h2>
        <div class="flex gap-2 align-items-center">
          <p-calendar [(ngModel)]="mesFiltro" view="month" dateFormat="mm/yy"
                      placeholder="Mês/Ano" [showIcon]="true" (onSelect)="carregar()" />
          <p-button label="Atualizar" icon="pi pi-refresh" (onClick)="carregar()" />
          <p-button label="Novo Lançamento" icon="pi pi-plus" routerLink="/admin/financeiro/novo"
                    severity="success" />
        </div>
      </div>

      @if (resumo()) {
        <!-- KPIs -->
        <div class="grid mb-4">
          <div class="col-12 md:col-4">
            <p-card styleClass="border-left-3 border-green-500">
              <div class="flex align-items-center justify-content-between">
                <div>
                  <p class="text-color-secondary m-0 text-sm">Receitas</p>
                  <p class="text-2xl font-bold text-green-600 m-0">
                    {{ resumo()!.totalReceitas | currency:'BRL':'symbol':'1.2-2' }}
                  </p>
                </div>
                <i class="pi pi-arrow-up text-green-500 text-3xl"></i>
              </div>
            </p-card>
          </div>
          <div class="col-12 md:col-4">
            <p-card styleClass="border-left-3 border-red-500">
              <div class="flex align-items-center justify-content-between">
                <div>
                  <p class="text-color-secondary m-0 text-sm">Despesas</p>
                  <p class="text-2xl font-bold text-red-600 m-0">
                    {{ resumo()!.totalDespesas | currency:'BRL':'symbol':'1.2-2' }}
                  </p>
                </div>
                <i class="pi pi-arrow-down text-red-500 text-3xl"></i>
              </div>
            </p-card>
          </div>
          <div class="col-12 md:col-4">
            <p-card [styleClass]="'border-left-3 ' + (resumo()!.saldo >= 0 ? 'border-blue-500' : 'border-orange-500')">
              <div class="flex align-items-center justify-content-between">
                <div>
                  <p class="text-color-secondary m-0 text-sm">Saldo</p>
                  <p class="text-2xl font-bold m-0"
                     [ngClass]="resumo()!.saldo >= 0 ? 'text-blue-600' : 'text-orange-600'">
                    {{ resumo()!.saldo | currency:'BRL':'symbol':'1.2-2' }}
                  </p>
                </div>
                <i class="pi pi-wallet text-blue-500 text-3xl"></i>
              </div>
            </p-card>
          </div>
        </div>

        <!-- Por Categoria -->
        <p-card header="Por Categoria">
          <p-table [value]="resumo()!.porCategoria" responsiveLayout="scroll">
            <ng-template pTemplate="header">
              <tr>
                <th>Categoria</th>
                <th>Tipo</th>
                <th class="text-right">Total</th>
              </tr>
            </ng-template>
            <ng-template pTemplate="body" let-r>
              <tr>
                <td>{{ r.nome }}</td>
                <td>
                  <p-tag [value]="r.tipo === 1 ? 'Receita' : 'Despesa'"
                         [severity]="r.tipo === 1 ? 'success' : 'danger'" />
                </td>
                <td class="text-right font-semibold"
                    [ngClass]="r.tipo === 1 ? 'text-green-700' : 'text-red-700'">
                  {{ r.total | currency:'BRL':'symbol':'1.2-2' }}
                </td>
              </tr>
            </ng-template>
            <ng-template pTemplate="emptymessage">
              <tr><td colspan="3" class="text-center">Nenhum lançamento no período.</td></tr>
            </ng-template>
          </p-table>
        </p-card>
      }
    </div>
  `
})
export class DashboardFinanceiroComponent implements OnInit {
  private svc = inject(FinanceiroService);

  resumo = signal<ResumoFinanceiroDto | null>(null);
  mesFiltro: Date = new Date();
  readonly Receita = TipoLancamento.Receita;

  ngOnInit() { this.carregar(); }

  carregar() {
    const mes = this.mesFiltro.getMonth() + 1;
    const ano = this.mesFiltro.getFullYear();
    this.svc.obterResumo(mes, ano).subscribe({ next: r => this.resumo.set(r) });
  }
}
