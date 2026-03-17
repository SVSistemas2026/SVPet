import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { AgendaService } from '../../../../core/services/agenda.service';
import { PetService } from '../../../../core/services/pet.service';
import { ServicoService } from '../../../../core/services/servico.service';
import { TutorService } from '../../../../core/services/tutor.service';
import {
  CriarAgendamentoRecorrenteDto,
  FrequenciaRecorrencia,
  FrequenciaRecorrenciaLabel
} from '../../../../core/models/agenda.model';
import { PetDto } from '../../../../core/models/pet.model';
import { ServicoDto } from '../../../../core/models/servico.model';
import { TutorResumoDto } from '../../../../core/models/tutor.model';

@Component({
  selector: 'app-form-recorrente',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    CalendarModule, DropdownModule, ButtonModule, ToastModule, CardModule, InputTextareaModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4" style="max-width:680px">
      <p-card>

        <!-- Tutor -->
        <div class="field mb-4">
          <label class="font-semibold block mb-1">Tutor *</label>
          <p-dropdown [options]="tutores()" [(ngModel)]="tutorSelecionadoId"
                      optionLabel="nome" optionValue="tutorId"
                      placeholder="Selecione o tutor" styleClass="w-full"
                      [filter]="true" filterBy="nome,email"
                      [loading]="carregandoTutores()"
                      (onChange)="onTutorChange()" />
        </div>

        <!-- Pet -->
        <div class="field mb-4">
          <label class="font-semibold block mb-1">Pet *</label>
          <p-dropdown [options]="pets()" [(ngModel)]="petSelecionadoId"
                      optionLabel="nome" optionValue="petId"
                      placeholder="Selecione o pet" styleClass="w-full"
                      [disabled]="!tutorSelecionadoId"
                      [loading]="carregandoPets()" />
        </div>

        <!-- Serviço -->
        <div class="field mb-4">
          <label class="font-semibold block mb-1">Serviço</label>
          <p-dropdown [options]="servicos()" [(ngModel)]="servicoSelecionadoId"
                      optionLabel="nome" optionValue="servicoId"
                      placeholder="Selecione o serviço (opcional)"
                      styleClass="w-full" [showClear]="true" />
        </div>

        <div class="grid">
          <!-- Dia da semana -->
          <div class="col-12 md:col-6">
            <div class="field mb-4">
              <label class="font-semibold block mb-1">Dia da semana *</label>
              <p-dropdown [options]="diasSemana" [(ngModel)]="diaSemana"
                          optionLabel="label" optionValue="value"
                          placeholder="Selecione o dia" styleClass="w-full" />
            </div>
          </div>

          <!-- Horário -->
          <div class="col-12 md:col-6">
            <div class="field mb-4">
              <label class="font-semibold block mb-1">Horário *</label>
              <p-calendar [(ngModel)]="horario" timeOnly [showSeconds]="false"
                          placeholder="HH:mm" styleClass="w-full" />
            </div>
          </div>
        </div>

        <!-- Frequência -->
        <div class="field mb-4">
          <label class="font-semibold block mb-1">Frequência *</label>
          <p-dropdown [options]="frequencias" [(ngModel)]="frequencia"
                      optionLabel="label" optionValue="value"
                      placeholder="Selecione a frequência" styleClass="w-full" />
        </div>

        <div class="grid">
          <!-- Data início -->
          <div class="col-12 md:col-6">
            <div class="field mb-4">
              <label class="font-semibold block mb-1">Data início *</label>
              <p-calendar [(ngModel)]="dataInicio" dateFormat="dd/mm/yy"
                          [minDate]="hoje" styleClass="w-full"
                          (onSelect)="atualizarDataFimSugerida()" />
            </div>
          </div>

          <!-- Data fim -->
          <div class="col-12 md:col-6">
            <div class="field mb-4">
              <label class="font-semibold block mb-1">Data fim *</label>
              <p-calendar [(ngModel)]="dataFim" dateFormat="dd/mm/yy"
                          [minDate]="dataInicio ?? hoje" styleClass="w-full" />
            </div>
          </div>
        </div>

        <!-- Atalhos de duração -->
        <div class="field mb-4">
          <label class="font-semibold block mb-2">Duração rápida</label>
          <div class="flex flex-wrap gap-2">
            @for (op of opcoesDuracao; track op.label) {
              <p-button [label]="op.label" severity="secondary" size="small"
                        outlined (onClick)="aplicarDuracao(op.meses)" />
            }
          </div>
        </div>

        <!-- Observações -->
        <div class="field mb-4">
          <label class="font-semibold block mb-1">Observações</label>
          <textarea pInputTextarea [(ngModel)]="observacoes"
                    rows="2" class="w-full" placeholder="Opcional"></textarea>
        </div>

        <div class="flex justify-content-end gap-2">
          <p-button label="Cancelar" severity="secondary" (onClick)="voltar()" />
          <p-button label="Salvar Recorrente" icon="pi pi-check"
                    [loading]="salvando()"
                    [disabled]="!tutorSelecionadoId || !petSelecionadoId || diaSemana === null || !horario || !dataInicio || !dataFim"
                    (onClick)="salvar()" />
        </div>

      </p-card>
    </div>
  `
})
export class FormRecorrenteComponent implements OnInit {
  private agendaSvc  = inject(AgendaService);
  private petSvc     = inject(PetService);
  private servicoSvc = inject(ServicoService);
  private tutorSvc   = inject(TutorService);
  private router     = inject(Router);
  private msg        = inject(MessageService);

  tutores        = signal<TutorResumoDto[]>([]);
  pets           = signal<PetDto[]>([]);
  servicos       = signal<ServicoDto[]>([]);
  carregandoTutores = signal(false);
  carregandoPets    = signal(false);
  salvando          = signal(false);

  tutorSelecionadoId   = '';
  petSelecionadoId     = '';
  servicoSelecionadoId: string | null = null;
  diaSemana: number | null = null;
  horario: Date | null = null;
  frequencia: FrequenciaRecorrencia = FrequenciaRecorrencia.Semanal;
  dataInicio: Date | null = null;
  dataFim: Date | null = null;
  observacoes = '';

  hoje = new Date();

  readonly diasSemana = [
    { label: 'Domingo',    value: 0 },
    { label: 'Segunda',    value: 1 },
    { label: 'Terça',      value: 2 },
    { label: 'Quarta',     value: 3 },
    { label: 'Quinta',     value: 4 },
    { label: 'Sexta',      value: 5 },
    { label: 'Sábado',     value: 6 },
  ];

  readonly frequencias = Object.entries(FrequenciaRecorrenciaLabel).map(([v, l]) => ({
    value: Number(v) as FrequenciaRecorrencia,
    label: l
  }));

  readonly opcoesDuracao = [
    { label: '1 mês',   meses: 1  },
    { label: '3 meses', meses: 3  },
    { label: '6 meses', meses: 6  },
    { label: '1 ano',   meses: 12 },
  ];

  ngOnInit() {
    this.carregarTutores();
    this.carregarServicos();
  }

  carregarTutores() {
    this.carregandoTutores.set(true);
    this.tutorSvc.listar({ pagina: 1, tamanhoPagina: 500 }).subscribe({
      next: r => { this.tutores.set(r.items); this.carregandoTutores.set(false); },
      error: () => this.carregandoTutores.set(false)
    });
  }

  onTutorChange() {
    this.petSelecionadoId = '';
    this.pets.set([]);
    if (!this.tutorSelecionadoId) return;
    this.carregandoPets.set(true);
    this.petSvc.listarTodosPorTutor(this.tutorSelecionadoId).subscribe({
      next: lista => { this.pets.set(lista); this.carregandoPets.set(false); },
      error: () => this.carregandoPets.set(false)
    });
  }

  carregarServicos() {
    this.servicoSvc.listar(true).subscribe({
      next: lista => this.servicos.set(lista)
    });
  }

  atualizarDataFimSugerida() {
    if (this.dataInicio && !this.dataFim) {
      const fim = new Date(this.dataInicio);
      fim.setMonth(fim.getMonth() + 1);
      this.dataFim = fim;
    }
  }

  aplicarDuracao(meses: number) {
    const inicio = this.dataInicio ?? new Date();
    if (!this.dataInicio) this.dataInicio = new Date(inicio);
    const fim = new Date(inicio);
    fim.setMonth(fim.getMonth() + meses);
    this.dataFim = fim;
  }

  salvar() {
    if (!this.tutorSelecionadoId || !this.petSelecionadoId ||
        this.diaSemana === null || !this.horario || !this.dataInicio || !this.dataFim) return;

    const toDateOnly = (d: Date) =>
      `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

    const horaStr = `${String(this.horario.getHours()).padStart(2, '0')}:${String(this.horario.getMinutes()).padStart(2, '0')}`;

    const dto: CriarAgendamentoRecorrenteDto = {
      tutorId:    this.tutorSelecionadoId,
      petId:      this.petSelecionadoId,
      servicoId:  this.servicoSelecionadoId || null,
      diaSemana:  this.diaSemana,
      horaInicio: horaStr,
      frequencia: this.frequencia,
      dataInicio: toDateOnly(this.dataInicio),
      dataFim:    toDateOnly(this.dataFim),
      observacoes: this.observacoes || null
    };

    this.salvando.set(true);
    this.agendaSvc.criarRecorrente(dto).subscribe({
      next: () => {
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: 'Agendamento recorrente criado!' });
        setTimeout(() => this.router.navigate(['/admin/agenda/recorrentes']), 1500);
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao criar recorrente.' });
      }
    });
  }

  voltar() { this.router.navigate(['/admin/agenda/recorrentes']); }
}
