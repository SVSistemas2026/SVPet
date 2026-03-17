import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { TooltipModule } from 'primeng/tooltip';
import { AgendaService } from '../../../../core/services/agenda.service';
import { AgendamentoRecorrenteDto } from '../../../../core/models/agenda.model';

@Component({
  selector: 'app-lista-recorrentes',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    TableModule, ButtonModule, TagModule, ToastModule, ConfirmDialogModule, TooltipModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />
    <div class="p-4">
      <div class="flex justify-content-between align-items-center mb-3">
        <h2 class="m-0">Clubinho — Agendamentos Recorrentes</h2>
        <a routerLink="/admin/agenda/recorrentes/novo">
          <p-button label="Novo Recorrente" icon="pi pi-plus" />
        </a>
      </div>

      <p-table [value]="recorrentes()" [loading]="carregando()"
               responsiveLayout="scroll" emptyMessage="Nenhum agendamento recorrente cadastrado.">
        <ng-template pTemplate="header">
          <tr>
            <th>Tutor</th>
            <th>Pet</th>
            <th>Serviço</th>
            <th>Dia/Hora</th>
            <th>Frequência</th>
            <th>Período</th>
            <th>Status</th>
            <th>Ações</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-r>
          <tr>
            <td>{{ r.tutorNome }}</td>
            <td>{{ r.petNome }}</td>
            <td>{{ r.servicoNome || '—' }}</td>
            <td>{{ r.diaSemanaLabel }} às {{ r.horaInicio }}</td>
            <td>{{ r.frequenciaLabel }}</td>
            <td style="white-space:nowrap; font-size:0.8125rem">
              {{ r.dataInicio | date:'dd/MM/yyyy' }} →
              {{ r.dataFim | date:'dd/MM/yyyy' }}
            </td>
            <td>
              <p-tag [value]="r.ativo ? 'Ativo' : 'Inativo'"
                     [severity]="r.ativo ? 'success' : 'secondary'" />
            </td>
            <td>
              <div class="flex gap-1">
                <p-button [icon]="r.ativo ? 'pi pi-pause' : 'pi pi-play'"
                          [severity]="r.ativo ? 'warning' : 'success'"
                          size="small"
                          [pTooltip]="r.ativo ? 'Desativar' : 'Ativar'"
                          (onClick)="alterarAtivo(r)" />
                <p-button icon="pi pi-trash" severity="danger" size="small"
                          pTooltip="Remover" (onClick)="confirmarRemover(r)" />
              </div>
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class ListaRecorrentesComponent implements OnInit {
  private svc     = inject(AgendaService);
  private msg     = inject(MessageService);
  private confirm = inject(ConfirmationService);

  recorrentes = signal<AgendamentoRecorrenteDto[]>([]);
  carregando  = signal(false);

  ngOnInit() { this.carregar(); }

  carregar() {
    this.carregando.set(true);
    this.svc.listarRecorrentes().subscribe({
      next: lista => { this.recorrentes.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  alterarAtivo(r: AgendamentoRecorrenteDto) {
    this.svc.alterarAtivoRecorrente(r.agendamentoRecorrenteId, !r.ativo).subscribe({
      next: atualizado => {
        this.recorrentes.update(lista =>
          lista.map(x => x.agendamentoRecorrenteId === atualizado.agendamentoRecorrenteId ? atualizado : x));
        this.msg.add({ severity: 'success', summary: `Recorrente ${atualizado.ativo ? 'ativado' : 'desativado'}.` });
      },
      error: (err) => this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro.' })
    });
  }

  confirmarRemover(r: AgendamentoRecorrenteDto) {
    this.confirm.confirm({
      message: `Remover recorrente de ${r.petNome} (${r.tutorNome}) às ${r.diaSemanaLabel} ${r.horaInicio}?`,
      header: 'Confirmar Remoção',
      icon: 'pi pi-trash',
      acceptLabel: 'Remover', rejectLabel: 'Cancelar',
      acceptButtonStyleClass: 'p-button-danger',
      accept: () => {
        this.svc.removerRecorrente(r.agendamentoRecorrenteId).subscribe({
          next: () => {
            this.recorrentes.update(lista =>
              lista.filter(x => x.agendamentoRecorrenteId !== r.agendamentoRecorrenteId));
            this.msg.add({ severity: 'success', summary: 'Recorrente removido.' });
          },
          error: (err) => this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro.' })
        });
      }
    });
  }
}
