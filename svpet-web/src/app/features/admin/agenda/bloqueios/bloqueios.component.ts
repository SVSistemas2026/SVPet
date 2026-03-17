import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService, ConfirmationService } from 'primeng/api';
import { TableModule } from 'primeng/table';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { CalendarModule } from 'primeng/calendar';
import { CheckboxModule } from 'primeng/checkbox';
import { InputTextModule } from 'primeng/inputtext';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { AgendaService } from '../../../../core/services/agenda.service';
import { BloqueioAgendaDto, CriarBloqueioDto } from '../../../../core/models/agenda.model';

@Component({
  selector: 'app-bloqueios',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    TableModule, ButtonModule, ToastModule, DialogModule, CalendarModule,
    CheckboxModule, InputTextModule, ConfirmDialogModule
  ],
  providers: [MessageService, ConfirmationService],
  template: `
    <p-toast />
    <p-confirmDialog />
    <div class="p-4">
      <div class="flex justify-content-between align-items-center mb-3">
        <h2 class="m-0">Bloqueios de Agenda</h2>
        <p-button label="Novo Bloqueio" icon="pi pi-plus" (onClick)="abrirNovo()" />
      </div>

      <!-- Filtro de mês -->
      <div class="flex gap-3 mb-3">
        <p-calendar [(ngModel)]="mesFiltro" view="month" dateFormat="mm/yy"
                    placeholder="Mês/Ano" [showIcon]="true" (onSelect)="carregar()" />
      </div>

      <p-table [value]="bloqueios()" [loading]="carregando()"
               responsiveLayout="scroll" emptyMessage="Nenhum bloqueio.">
        <ng-template pTemplate="header">
          <tr>
            <th>Período</th>
            <th>Horário</th>
            <th>Motivo</th>
            <th></th>
          </tr>
        </ng-template>
        <ng-template pTemplate="body" let-b>
          <tr>
            <td>
              {{ b.dataInicio | date:'dd/MM/yyyy' }}
              @if (b.dataInicio !== b.dataFim) { até {{ b.dataFim | date:'dd/MM/yyyy' }} }
            </td>
            <td>{{ b.diaTodo ? 'Dia todo' : (b.horaInicio + ' – ' + b.horaFim) }}</td>
            <td>{{ b.motivo }}</td>
            <td>
              <p-button icon="pi pi-trash" severity="danger" size="small"
                (onClick)="remover(b)" />
            </td>
          </tr>
        </ng-template>
      </p-table>
    </div>

    <p-dialog header="Novo Bloqueio" [(visible)]="dialogVisivel"
              [modal]="true" [style]="{width:'480px'}">
      <div class="flex flex-column gap-3 mt-2">
        <div class="field">
          <label>Data início *</label>
          <p-calendar [(ngModel)]="form.dataInicio" dateFormat="yy-mm-dd"
                      dataType="string" class="w-full mt-1" />
        </div>
        <div class="field">
          <label>Data fim *</label>
          <p-calendar [(ngModel)]="form.dataFim" dateFormat="yy-mm-dd"
                      dataType="string" class="w-full mt-1" />
        </div>
        <div class="field-checkbox">
          <p-checkbox [(ngModel)]="form.diaTodo" [binary]="true" inputId="diaTodo" />
          <label for="diaTodo" class="ml-2">Dia todo</label>
        </div>
        @if (!form.diaTodo) {
          <div class="flex gap-3">
            <div class="field flex-1">
              <label>Hora início</label>
              <input type="time" [(ngModel)]="form.horaInicio"
                     class="p-inputtext p-component w-full mt-1" />
            </div>
            <div class="field flex-1">
              <label>Hora fim</label>
              <input type="time" [(ngModel)]="form.horaFim"
                     class="p-inputtext p-component w-full mt-1" />
            </div>
          </div>
        }
        <div class="field">
          <label>Motivo *</label>
          <input pInputText [(ngModel)]="form.motivo" class="w-full mt-1" />
        </div>
      </div>
      <ng-template pTemplate="footer">
        <p-button label="Cancelar" severity="secondary" (onClick)="dialogVisivel = false" />
        <p-button label="Salvar" [loading]="salvando()" (onClick)="salvar()" />
      </ng-template>
    </p-dialog>
  `
})
export class BloqueiosComponent implements OnInit {
  private svc = inject(AgendaService);
  private msg = inject(MessageService);
  private confirm = inject(ConfirmationService);

  bloqueios = signal<BloqueioAgendaDto[]>([]);
  carregando = signal(false);
  salvando = signal(false);
  dialogVisivel = false;
  mesFiltro: Date | null = null;

  form: CriarBloqueioDto = this.formVazio();

  ngOnInit() {
    this.mesFiltro = new Date();
    this.carregar();
  }

  carregar() {
    const d = this.mesFiltro ?? new Date();
    this.carregando.set(true);
    this.svc.listarBloqueios(d.getMonth() + 1, d.getFullYear()).subscribe({
      next: lista => { this.bloqueios.set(lista); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }

  abrirNovo() {
    this.form = this.formVazio();
    this.dialogVisivel = true;
  }

  salvar() {
    if (!this.form.dataInicio || !this.form.dataFim || !this.form.motivo) {
      this.msg.add({ severity: 'warn', summary: 'Preencha os campos obrigatórios.' });
      return;
    }
    this.salvando.set(true);
    this.svc.criarBloqueio(this.form).subscribe({
      next: () => {
        this.salvando.set(false);
        this.dialogVisivel = false;
        this.msg.add({ severity: 'success', summary: 'Bloqueio criado.' });
        this.carregar();
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao criar bloqueio.' });
      }
    });
  }

  remover(b: BloqueioAgendaDto) {
    this.confirm.confirm({
      message: `Remover bloqueio "${b.motivo}"?`,
      accept: () => {
        this.svc.removerBloqueio(b.bloqueioId).subscribe({
          next: () => {
            this.msg.add({ severity: 'success', summary: 'Bloqueio removido.' });
            this.carregar();
          },
          error: () => this.msg.add({ severity: 'error', summary: 'Erro ao remover.' })
        });
      }
    });
  }

  private formVazio(): CriarBloqueioDto {
    return {
      dataInicio: '',
      dataFim: '',
      horaInicio: null,
      horaFim: null,
      diaTodo: true,
      motivo: ''
    };
  }
}
