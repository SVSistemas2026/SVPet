import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { InputNumberModule } from 'primeng/inputnumber';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CheckboxModule } from 'primeng/checkbox';
import { CardModule } from 'primeng/card';
import { AgendaService } from '../../../../core/services/agenda.service';
import {
  ConfiguracaoAgendaDto,
  SalvarConfiguracaoAgendaDto,
  SalvarDiaSemanaDto
} from '../../../../core/models/agenda.model';

@Component({
  selector: 'app-agenda-config',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputNumberModule, ButtonModule, ToastModule, CheckboxModule, CardModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4 max-w-2xl mx-auto">
      <h2>Configuração da Agenda</h2>

      @if (config()) {
        <p-card>
          <div class="grid">
            <div class="col-6 field">
              <label>Duração do slot (min)</label>
              <p-inputNumber [(ngModel)]="config()!.duracaoSlotMinutos"
                             [min]="15" [max]="480" class="w-full mt-1" />
            </div>
            <div class="col-6 field">
              <label>Intervalo entre slots (min)</label>
              <p-inputNumber [(ngModel)]="config()!.intervaloEntreSlotMinutos"
                             [min]="0" [max]="120" class="w-full mt-1" />
            </div>
            <div class="col-6 field">
              <label>Antecedência máx. reserva (dias)</label>
              <p-inputNumber [(ngModel)]="config()!.limiteReservasAntecipacaoDias"
                             [min]="1" [max]="365" class="w-full mt-1" />
            </div>
            <div class="col-6 field">
              <label>Antecedência mín. cancelamento (h)</label>
              <p-inputNumber [(ngModel)]="config()!.cancelamentoMinimoHoras"
                             [min]="0" [max]="72" class="w-full mt-1" />
            </div>
          </div>

          <h3>Dias e Horários</h3>
          <div class="flex flex-column gap-3">
            @for (dia of config()!.diasSemana; track dia.diaSemana) {
              <div class="flex align-items-center gap-3">
                <p-checkbox [(ngModel)]="dia.ativo" [binary]="true" />
                <span class="w-8rem font-semibold">{{ dia.diaSemanaLabel }}</span>
                <input type="time" [(ngModel)]="dia.horaInicio"
                       [disabled]="!dia.ativo" class="p-inputtext p-component" />
                <span>até</span>
                <input type="time" [(ngModel)]="dia.horaFim"
                       [disabled]="!dia.ativo" class="p-inputtext p-component" />
              </div>
            }
          </div>

          <div class="flex justify-content-end mt-4">
            <p-button label="Salvar" icon="pi pi-save"
                      [loading]="salvando()" (onClick)="salvar()" />
          </div>
        </p-card>
      }
    </div>
  `
})
export class AgendaConfigComponent implements OnInit {
  private svc = inject(AgendaService);
  private msg = inject(MessageService);

  config = signal<ConfiguracaoAgendaDto | null>(null);
  salvando = signal(false);

  ngOnInit() {
    this.svc.obterConfiguracao().subscribe({
      next: c => this.config.set(c),
      error: () => this.msg.add({ severity: 'error', summary: 'Erro ao carregar configuração.' })
    });
  }

  salvar() {
    const c = this.config();
    if (!c) return;

    const dto: SalvarConfiguracaoAgendaDto = {
      duracaoSlotMinutos: c.duracaoSlotMinutos,
      intervaloEntreSlotMinutos: c.intervaloEntreSlotMinutos,
      limiteReservasAntecipacaoDias: c.limiteReservasAntecipacaoDias,
      cancelamentoMinimoHoras: c.cancelamentoMinimoHoras,
      diasSemana: c.diasSemana.map<SalvarDiaSemanaDto>(d => ({
        diaSemana: d.diaSemana,
        horaInicio: d.horaInicio,
        horaFim: d.horaFim,
        ativo: d.ativo
      }))
    };

    this.salvando.set(true);
    this.svc.salvarConfiguracao(dto).subscribe({
      next: updated => {
        this.config.set(updated);
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: 'Configuração salva.' });
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar.' });
      }
    });
  }
}
