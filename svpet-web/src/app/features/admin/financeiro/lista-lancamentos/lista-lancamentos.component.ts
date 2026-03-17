import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ConfirmationService, MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { FinanceiroService } from '../../../../core/services/financeiro.service';
import { CategoriaFinanceiraDto, LancamentoDto, TipoLancamento } from '../../../../core/models/financeiro.model';

@Component({
  selector: 'app-lista-lancamentos',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    TableModule, ButtonModule, TagModule, ToastModule, ConfirmDialogModule,
    CalendarModule, DropdownModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />
    <div class="p-4">
      <div class="flex align-items-center justify-content-between mb-3">
        <h2 class="m-0">Lançamentos Financeiros</h2>
        <div class="flex gap-2">
          <p-button label="Dashboard" icon="pi pi-chart-bar" severity="secondary"
                    routerLink="/admin/financeiro/dashboard" />
          <p-button label="Novo Lançamento" icon="pi pi-plus" routerLink="/admin/financeiro/novo" />
        </div>
      </div>

      <div class="flex flex-wrap gap-3 mb-3">
        <p-calendar [(ngModel)]="mesFiltro" view="month" dateFormat="mm/yy"
                    placeholder="Mês/Ano" [showIcon]="true" (onSelect)="carregar()" />
        <p-dropdown [options]="tipoOpcoes" [(ngModel)]="tipoFiltro" optionLabel="label"
                    optionValue="value" placeholder="Todos os tipos"
                    [showClear]="true" (onChange)="carregar()" />
        <p-dropdown [options]="categorias()" [(ngModel)]="categoriaFiltro" optionLabel="nome"
                    optionValue="categoriaId" placeholder="Todas as categorias"
                    [showClear]="true" (onChange)="carregar()" />
        <p-button label="Filtrar" icon="pi pi-search" (onClick)="carregar()" />
      </div>

      <p-table [value]="lancamentos()" [loading]="carregando()" responsiveLayout="scroll"
               emptyMessage="Nenhum lançamento encontrado.">
        <ng-template pTemplate="header">
          <tr>
            <th>Data</th>
            <th>Descrição</th>
            <th>Categoria</th>
            <th>Tipo</th>
            <th class="text-right">Valor</th>
            <th style="width:120px"></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-l>
          <tr>
            <td>{{ l.dataLancamento | date:'dd/MM/yyyy' }}</td>
            <td>
              {{ l.descricao }}
              @if (l.agendamentoId) {
                <span class="ml-1 text-xs text-color-secondary">(auto)</span>
              }
            </td>
            <td>{{ l.categoriaNome }}</td>
            <td>
              <p-tag [value]="l.tipoLabel"
                     [severity]="l.tipo === 1 ? 'success' : 'danger'" />
            </td>
            <td class="text-right font-semibold"
                [ngClass]="l.tipo === 1 ? 'text-green-700' : 'text-red-700'">
              {{ l.valor | currency:'BRL':'symbol':'1.2-2' }}
            </td>
            <td>
              @if (!l.agendamentoId) {
                <div class="flex gap-1 justify-content-end">
                  <p-button icon="pi pi-pencil" size="small" severity="secondary"
                            [routerLink]="['/admin/financeiro', l.lancamentoId, 'editar']" />
                  <p-button icon="pi pi-trash" size="small" severity="danger"
                            (onClick)="confirmarRemocao(l)" />
                </div>
              }
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ListaLancamentosComponent implements OnInit {
  private svc = inject(FinanceiroService);
  private router = inject(Router);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);

  lancamentos = signal<LancamentoDto[]>([]);
  categorias = signal<CategoriaFinanceiraDto[]>([]);
  carregando = signal(false);

  mesFiltro: Date = new Date();
  tipoFiltro: TipoLancamento | null = null;
  categoriaFiltro: string | null = null;

  tipoOpcoes = [
    { label: 'Receita', value: TipoLancamento.Receita },
    { label: 'Despesa', value: TipoLancamento.Despesa }
  ];

  ngOnInit() {
    this.svc.listarCategorias().subscribe({ next: c => this.categorias.set(c) });
    this.carregar();
  }

  carregar() {
    this.carregando.set(true);
    const filtro = {
      mes: this.mesFiltro.getMonth() + 1,
      ano: this.mesFiltro.getFullYear(),
      tipo: this.tipoFiltro ?? undefined,
      categoriaId: this.categoriaFiltro ?? undefined
    };
    this.svc.listarLancamentos(filtro).subscribe({
      next: lista => { this.lancamentos.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  confirmarRemocao(l: LancamentoDto) {
    this.confirm.confirm({
      message: `Remover o lançamento "${l.descricao}"?`,
      header: 'Confirmar exclusão',
      icon: 'pi pi-exclamation-triangle',
      accept: () => {
        this.svc.removerLancamento(l.lancamentoId).subscribe({
          next: () => {
            this.msg.add({ severity: 'success', summary: 'Lançamento removido.' });
            this.carregar();
          },
          error: (err) => this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao remover.' })
        });
      }
    });
  }
}
