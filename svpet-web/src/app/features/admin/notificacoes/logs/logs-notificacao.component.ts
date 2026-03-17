import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { ToastModule } from 'primeng/toast';
import { CheckboxModule } from 'primeng/checkbox';
import { CalendarModule } from 'primeng/calendar';
import { TooltipModule } from 'primeng/tooltip';
import { NotificacaoService } from '../../../../core/services/notificacao.service';
import { LogNotificacaoDto } from '../../../../core/models/notificacao.model';

@Component({
  selector: 'app-logs-notificacao',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    TableModule, ButtonModule, TagModule, ToastModule, CheckboxModule, CalendarModule, TooltipModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4">
      <h2>Log de Notificações</h2>

      <div class="flex flex-wrap gap-3 mb-3 align-items-center">
        <p-calendar [(ngModel)]="mesFiltro" view="month" dateFormat="mm/yy"
                    placeholder="Mês/Ano" [showIcon]="true" (onSelect)="carregar()" />
        <div class="flex align-items-center gap-2">
          <p-checkbox [(ngModel)]="apenasErros" [binary]="true" inputId="erros" />
          <label for="erros">Apenas erros</label>
        </div>
        <p-button label="Filtrar" icon="pi pi-search" (onClick)="carregar()" />
      </div>

      <p-table [value]="logs()" [loading]="carregando()"
               responsiveLayout="scroll" emptyMessage="Nenhum log encontrado.">
        <ng-template pTemplate="header">
          <tr>
            <th>Data</th>
            <th>Evento</th>
            <th>Destinatário</th>
            <th>Status</th>
            <th>Erro</th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-log>
          <tr>
            <td>{{ log.createdAt | date:'dd/MM/yyyy HH:mm' }}</td>
            <td>{{ log.eventoLabel }}</td>
            <td>{{ log.destinatario }}</td>
            <td>
              <p-tag [value]="log.sucesso ? 'Enviado' : 'Falha'"
                     [severity]="log.sucesso ? 'success' : 'danger'" />
            </td>
            <td>
              @if (log.erroDetalhes) {
                <span class="text-sm text-red-500" [pTooltip]="log.erroDetalhes">
                  {{ log.erroDetalhes | slice:0:60 }}...
                </span>
              }
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>
  `
})
export class LogsNotificacaoComponent implements OnInit {
  private svc = inject(NotificacaoService);
  private msg = inject(MessageService);

  logs = signal<LogNotificacaoDto[]>([]);
  carregando = signal(false);
  mesFiltro: Date | null = null;
  apenasErros = false;

  ngOnInit() {
    this.mesFiltro = new Date();
    this.carregar();
  }

  carregar() {
    this.carregando.set(true);
    const params: Record<string, unknown> = {};
    if (this.mesFiltro) {
      params['mes'] = this.mesFiltro.getMonth() + 1;
      params['ano'] = this.mesFiltro.getFullYear();
    }
    if (this.apenasErros) params['apenasErros'] = true;

    this.svc.listarLogs(params as never).subscribe({
      next: lista => { this.logs.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }
}
