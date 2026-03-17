import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { RouterLink } from '@angular/router';
import { AgendaService } from '../../../../core/services/agenda.service';
import {
  AgendamentoDto,
  StatusAgendamento,
  StatusAgendamentoLabel
} from '../../../../core/models/agenda.model';

type Severity = 'info' | 'success' | 'warning' | 'danger' | 'secondary';

@Component({
  selector: 'app-lista-agendamentos',
  standalone: true,
  imports: [
    CommonModule, FormsModule, RouterLink,
    TableModule, ButtonModule, TagModule, ToastModule, DropdownModule, CalendarModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4">
      <div class="flex justify-content-between align-items-center mb-3">
        <h2 class="m-0">Agendamentos</h2>
        <a routerLink="/admin/agenda/novo">
          <p-button label="Novo Agendamento" icon="pi pi-plus" />
        </a>
      </div>

      <!-- Filtros -->
      <div class="flex flex-wrap gap-3 mb-3">
        <p-calendar [(ngModel)]="mesSelecionado" view="month" dateFormat="mm/yy"
                    placeholder="Mês/Ano" (onSelect)="carregar()" [showIcon]="true" />
        <p-dropdown [options]="statusOpcoes" [(ngModel)]="statusFiltro"
                    optionLabel="label" optionValue="value"
                    placeholder="Status" (onChange)="carregar()" [showClear]="true" />
      </div>

      <p-table [value]="agendamentos()" [loading]="carregando()"
               responsiveLayout="scroll" emptyMessage="Nenhum agendamento.">
        <ng-template pTemplate="header">
          <tr>
            <th>Data/Hora</th>
            <th>Tutor</th>
            <th>Pet</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-ag>
          <tr>
            <td>{{ ag.dataHoraInicio | date:'dd/MM/yyyy HH:mm' }}</td>
            <td>{{ ag.tutorNome }}</td>
            <td>{{ ag.petNome }}</td>
            <td><p-tag [value]="ag.statusNome" [severity]="severidade(ag.status)" /></td>
            <td>
              <div class="flex gap-1">
                @if (ag.status === StatusAgendamento.Pendente) {
                  <p-button icon="pi pi-check" severity="success" size="small"
                    pTooltip="Confirmar" (onClick)="acao(ag.agendamentoId, 'confirmar')" />
                }
                @if (ag.status === StatusAgendamento.Confirmado) {
                  <p-button icon="pi pi-play" severity="info" size="small"
                    pTooltip="Iniciar" (onClick)="acao(ag.agendamentoId, 'iniciar')" />
                }
                @if (ag.status === StatusAgendamento.EmExecucao) {
                  <p-button icon="pi pi-flag" severity="success" size="small"
                    pTooltip="Concluir" (onClick)="acao(ag.agendamentoId, 'concluir')" />
                }
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ListaAgendamentosComponent implements OnInit {
  private svc = inject(AgendaService);
  private msg = inject(MessageService);

  agendamentos = signal<AgendamentoDto[]>([]);
  carregando = signal(false);
  mesSelecionado: Date | null = null;
  statusFiltro: StatusAgendamento | null = null;

  readonly StatusAgendamento = StatusAgendamento;

  statusOpcoes = Object.entries(StatusAgendamentoLabel).map(([v, l]) => ({
    value: Number(v) as StatusAgendamento,
    label: l
  }));

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    const params: Record<string, unknown> = {};
    if (this.mesSelecionado) {
      params['mes'] = this.mesSelecionado.getMonth() + 1;
      params['ano'] = this.mesSelecionado.getFullYear();
    }
    if (this.statusFiltro !== null) params['status'] = this.statusFiltro;

    this.svc.listar(params as never).subscribe({
      next: lista => { this.agendamentos.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  acao(id: string, tipo: 'confirmar' | 'iniciar' | 'concluir') {
    const obs$ = tipo === 'confirmar' ? this.svc.confirmar(id)
               : tipo === 'iniciar'   ? this.svc.iniciar(id)
               : this.svc.concluir(id);

    obs$.subscribe({
      next: () => {
        this.msg.add({ severity: 'success', summary: 'Status atualizado.' });
        this.carregar();
      },
      error: (err) => this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro.' })
    });
  }

  severidade(status: StatusAgendamento): Severity {
    const map: Record<StatusAgendamento, Severity> = {
      [StatusAgendamento.Pendente]:   'warning',
      [StatusAgendamento.Confirmado]: 'info',
      [StatusAgendamento.EmExecucao]: 'success',
      [StatusAgendamento.Concluido]:  'secondary',
      [StatusAgendamento.Cancelado]:  'danger',
    };
    return map[status] ?? 'info';
  }
}
