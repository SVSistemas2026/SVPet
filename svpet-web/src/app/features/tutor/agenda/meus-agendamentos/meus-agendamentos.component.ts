import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { FormsModule } from '@angular/forms';
import { AgendaService } from '../../../../core/services/agenda.service';
import {
  AgendamentoDto,
  CancelarAgendamentoDto,
  StatusAgendamento
} from '../../../../core/models/agenda.model';

type Severity = 'info' | 'success' | 'warning' | 'danger' | 'secondary';

@Component({
  selector: 'app-meus-agendamentos',
  standalone: true,
  imports: [
    CommonModule, RouterLink, FormsModule,
    TableModule, ButtonModule, TagModule, ToastModule, DialogModule, InputTextareaModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4">
      <div class="flex justify-content-between align-items-center mb-3">
        <h2 class="m-0">Meus Agendamentos</h2>
        <a routerLink="/tutor/agenda/novo">
          <p-button label="Novo Agendamento" icon="pi pi-plus" />
        </a>
      </div>

      <p-table [value]="agendamentos()" [loading]="carregando()" responsiveLayout="scroll"
               emptyMessage="Nenhum agendamento encontrado.">
        <ng-template pTemplate="header">
          <tr>
            <th>Data/Hora</th>
            <th>Pet</th>
            <th>Status</th>
            <th>Observações</th>
            <th></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-ag>
          <tr>
            <td>{{ ag.dataHoraInicio | date:'dd/MM/yyyy HH:mm' }}</td>
            <td>{{ ag.petNome }} ({{ ag.petEspecie }})</td>
            <td>
              <p-tag [value]="ag.statusNome" [severity]="severidade(ag.status)" />
            </td>
            <td>{{ ag.observacoes || '—' }}</td>
            <td>
              @if (ag.status === StatusAgendamento.Pendente || ag.status === StatusAgendamento.Confirmado) {
                <p-button icon="pi pi-times" severity="danger" size="small"
                  (onClick)="abrirCancelar(ag)" />
              }
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog header="Cancelar Agendamento" [(visible)]="dialogVisivel"
              [modal]="true" [style]="{width: '400px'}">
      <p>Pet: <strong>{{ agendamentoSelecionado()?.petNome }}</strong></p>
      <p>Data: <strong>{{ agendamentoSelecionado()?.dataHoraInicio | date:'dd/MM/yyyy HH:mm' }}</strong></p>
      <div class="field mt-3">
        <label>Motivo (opcional)</label>
        <textarea pInputTextarea [(ngModel)]="motivoCancelamento"
                  rows="3" class="w-full mt-1"></textarea>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Fechar" severity="secondary" (onClick)="dialogVisivel = false" />
        <p-button label="Confirmar Cancelamento" severity="danger"
                  [loading]="salvando()" (onClick)="confirmarCancelar()" />
      </ng-template>
    </p-dialog>
  `
})
export class MeusAgendamentosComponent implements OnInit {
  private svc = inject(AgendaService);
  private msg = inject(MessageService);

  agendamentos = signal<AgendamentoDto[]>([]);
  carregando = signal(false);
  salvando = signal(false);
  agendamentoSelecionado = signal<AgendamentoDto | null>(null);
  dialogVisivel = false;
  motivoCancelamento = '';

  readonly StatusAgendamento = StatusAgendamento;

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.svc.listar().subscribe({
      next: lista => { this.agendamentos.set(lista); this.carregando.set(false); },
      error: () => { this.carregando.set(false); }
    });
  }

  abrirCancelar(ag: AgendamentoDto) {
    this.agendamentoSelecionado.set(ag);
    this.motivoCancelamento = '';
    this.dialogVisivel = true;
  }

  confirmarCancelar() {
    const ag = this.agendamentoSelecionado();
    if (!ag) return;

    const dto: CancelarAgendamentoDto = { motivo: this.motivoCancelamento || null };
    this.salvando.set(true);
    this.svc.cancelar(ag.agendamentoId, dto).subscribe({
      next: () => {
        this.salvando.set(false);
        this.dialogVisivel = false;
        this.msg.add({ severity: 'success', summary: 'Agendamento cancelado.' });
        this.carregar();
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao cancelar.' });
      }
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
