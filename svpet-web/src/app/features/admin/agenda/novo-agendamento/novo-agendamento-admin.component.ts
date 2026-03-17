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
import { CriarAgendamentoDto, SlotDto } from '../../../../core/models/agenda.model';
import { PetDto } from '../../../../core/models/pet.model';
import { ServicoDto } from '../../../../core/models/servico.model';
import { TutorResumoDto } from '../../../../core/models/tutor.model';

@Component({
  selector: 'app-novo-agendamento-admin',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    CalendarModule, DropdownModule, ButtonModule, ToastModule, CardModule, InputTextareaModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4" style="max-width:640px">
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
                      styleClass="w-full" [showClear]="true"
                      (onChange)="onServicoChange()" />
          @if (servicoSelecionado()) {
            <div class="text-sm mt-1" style="color:#6b7280">
              {{ servicoSelecionado()!.duracaoMinutos }} min —
              {{ servicoSelecionado()!.preco | currency:'BRL':'symbol':'1.2-2':'pt-BR' }}
            </div>
          }
        </div>

        <!-- Data -->
        <div class="field mb-4">
          <label class="font-semibold block mb-1">Data *</label>
          <p-calendar [(ngModel)]="dataSelecionada" dateFormat="dd/mm/yy"
                      [minDate]="hoje" [maxDate]="dataMaxima"
                      styleClass="w-full" (onSelect)="carregarSlots()" />
        </div>

        <!-- Slots -->
        @if (carregandoSlots()) {
          <p class="mb-3" style="color:#6b7280">Carregando horários...</p>
        } @else if (slots().length > 0) {
          <div class="field mb-4">
            <label class="font-semibold block mb-2">Horário *</label>
            <div class="flex flex-wrap gap-2">
              @for (slot of slots(); track slot.dataHoraInicio) {
                <p-button
                  [label]="(slot.dataHoraInicio | date:'HH:mm') ?? ''"
                  [outlined]="slotSelecionado()?.dataHoraInicio !== slot.dataHoraInicio"
                  [disabled]="!slot.disponivel"
                  (onClick)="slotSelecionado.set(slot)"
                  size="small" />
              }
            </div>
          </div>
        } @else if (dataSelecionada && !carregandoSlots()) {
          <p class="mb-3" style="color:#f97316">Nenhum horário disponível para esta data.</p>
        }

        <!-- Observações -->
        <div class="field mb-4">
          <label class="font-semibold block mb-1">Observações</label>
          <textarea pInputTextarea [(ngModel)]="observacoes"
                    rows="3" class="w-full" placeholder="Opcional"></textarea>
        </div>

        <div class="flex justify-content-end gap-2">
          <p-button label="Cancelar" severity="secondary" (onClick)="voltar()" />
          <p-button label="Confirmar Agendamento" icon="pi pi-check"
                    [loading]="salvando()"
                    [disabled]="!petSelecionadoId || !slotSelecionado()"
                    (onClick)="salvar()" />
        </div>

      </p-card>
    </div>
  `
})
export class NovoAgendamentoAdminComponent implements OnInit {
  private agendaSvc  = inject(AgendaService);
  private petSvc     = inject(PetService);
  private servicoSvc = inject(ServicoService);
  private tutorSvc   = inject(TutorService);
  private router     = inject(Router);
  private msg        = inject(MessageService);

  tutores        = signal<TutorResumoDto[]>([]);
  pets           = signal<PetDto[]>([]);
  servicos       = signal<ServicoDto[]>([]);
  slots          = signal<SlotDto[]>([]);

  carregandoTutores = signal(false);
  carregandoPets    = signal(false);
  carregandoSlots   = signal(false);
  salvando          = signal(false);

  tutorSelecionadoId   = '';
  petSelecionadoId     = '';
  servicoSelecionadoId: string | null = null;
  servicoSelecionado   = signal<ServicoDto | null>(null);
  dataSelecionada: Date | null = null;
  slotSelecionado      = signal<SlotDto | null>(null);
  observacoes          = '';

  hoje        = new Date();
  dataMaxima  = new Date();

  ngOnInit() {
    this.dataMaxima.setDate(this.dataMaxima.getDate() + 30);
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
    this.slots.set([]);
    this.slotSelecionado.set(null);
    this.dataSelecionada = null;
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

  onServicoChange() {
    const s = this.servicos().find(sv => sv.servicoId === this.servicoSelecionadoId) ?? null;
    this.servicoSelecionado.set(s);
    if (this.dataSelecionada) this.carregarSlots();
  }

  carregarSlots() {
    if (!this.dataSelecionada) return;
    const iso = this.dataSelecionada.toISOString().split('T')[0];
    this.carregandoSlots.set(true);
    this.slotSelecionado.set(null);
    this.agendaSvc.obterSlots(iso, this.servicoSelecionadoId).subscribe({
      next: lista => { this.slots.set(lista); this.carregandoSlots.set(false); },
      error: () => this.carregandoSlots.set(false)
    });
  }

  salvar() {
    const slot = this.slotSelecionado();
    if (!this.petSelecionadoId || !slot) return;

    const dto: CriarAgendamentoDto = {
      petId:         this.petSelecionadoId,
      servicoId:     this.servicoSelecionadoId || null,
      dataHoraInicio: slot.dataHoraInicio,
      observacoes:   this.observacoes || null
    };

    this.salvando.set(true);
    this.agendaSvc.criar(dto).subscribe({
      next: () => {
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: 'Agendamento criado com sucesso!' });
        setTimeout(() => this.router.navigate(['/admin/agenda']), 1500);
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao criar agendamento.' });
      }
    });
  }

  voltar() { this.router.navigate(['/admin/agenda']); }
}
