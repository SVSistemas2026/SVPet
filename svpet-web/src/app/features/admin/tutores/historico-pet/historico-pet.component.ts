import { Component, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { DividerModule } from 'primeng/divider';
import { TimelineModule } from 'primeng/timeline';
import { PetService } from '../../../../core/services/pet.service';
import {
  PetDto, HistoricoAtendimentoDto, EspecieLabels, StatusAgendamentoLabels
} from '../../../../core/models/pet.model';

type TagSeverity = 'success' | 'info' | 'warning' | 'danger' | 'secondary' | 'contrast' | undefined;

@Component({
  selector: 'app-historico-pet',
  standalone: true,
  imports: [
    CommonModule, RouterLink,
    CardModule, TagModule, ButtonModule, DividerModule, TimelineModule
  ],
  template: `
    @if (carregando) {
      <div class="flex justify-content-center p-6">
        <i class="pi pi-spin pi-spinner text-4xl text-primary"></i>
      </div>
    } @else {

      <div class="flex align-items-center gap-2 mb-3">
        <a [routerLink]="['/admin/tutores', tutorId]">
          <p-button icon="pi pi-arrow-left" severity="secondary" [text]="true" label="Voltar" />
        </a>
        <h2 class="m-0">
          Prontuário — {{ pet?.nome ?? 'Pet' }}
          @if (pet) {
            <span class="text-color-secondary font-normal text-sm ml-2">{{ especieLabels[pet.especie] }}</span>
          }
        </h2>
      </div>

      @if (pet) {
        <div class="grid mb-3">
          <div class="col-12 md:col-6">
            <p-card>
              <div class="flex flex-column gap-2 text-sm">
                <div class="flex gap-2">
                  <span class="font-medium w-8rem">Raça:</span>
                  <span>{{ pet.raca ?? '—' }}</span>
                </div>
                <div class="flex gap-2">
                  <span class="font-medium w-8rem">Nascimento:</span>
                  <span>{{ pet.dataNascimento ? (pet.dataNascimento | date:'dd/MM/yyyy') : '—' }}</span>
                </div>
                <div class="flex gap-2">
                  <span class="font-medium w-8rem">Idade:</span>
                  <span>{{ pet.idadeAnos != null ? pet.idadeAnos + ' anos' : '—' }}</span>
                </div>
                <div class="flex gap-2">
                  <span class="font-medium w-8rem">Clubinho:</span>
                  <p-tag
                    [value]="pet.clubinho ? 'Sim' : 'Não'"
                    [severity]="pet.clubinho ? 'success' : 'secondary'" />
                </div>
                <div class="flex gap-2">
                  <span class="font-medium w-8rem">Última Vacina:</span>
                  <span>{{ pet.ultimaVacina ? (pet.ultimaVacina | date:'dd/MM/yyyy') : '—' }}</span>
                </div>
                <div class="flex gap-2">
                  <span class="font-medium w-8rem">Último Vermíf.:</span>
                  <span>{{ pet.ultimoVermifugo ? (pet.ultimoVermifugo | date:'dd/MM/yyyy') : '—' }}</span>
                </div>
                @if (pet.observacoes) {
                  <p-divider />
                  <div class="flex flex-column gap-1">
                    <span class="font-medium">Observações:</span>
                    <span class="text-color-secondary">{{ pet.observacoes }}</span>
                  </div>
                }
              </div>
            </p-card>
          </div>
        </div>
      }

      <p-card [header]="'Histórico de Atendimentos (' + historico.length + ')'">
        @if (historico.length === 0) {
          <p class="text-color-secondary text-center py-3">Nenhum atendimento registrado.</p>
        } @else {
          <p-timeline [value]="historico" align="left">
            <ng-template pTemplate="marker" let-item>
              <span class="flex w-2rem h-2rem align-items-center justify-content-center
                           border-circle text-white"
                    [style.background]="statusColor(item.status)">
                <i class="pi pi-briefcase text-xs"></i>
              </span>
            </ng-template>
            <ng-template pTemplate="content" let-item>
              <p-card styleClass="mb-3">
                <div class="flex align-items-start justify-content-between gap-2 flex-wrap">
                  <div class="flex flex-column gap-1">
                    <div class="flex align-items-center gap-2">
                      <span class="font-semibold">{{ item.servicoNome ?? 'Serviço não informado' }}</span>
                      <p-tag [value]="statusLabels[item.status]" [severity]="statusSeverity(item.status)" />
                    </div>
                    <span class="text-sm text-color-secondary">
                      {{ item.dataHoraInicio | date:'dd/MM/yyyy HH:mm' }}
                    </span>
                    @if (item.precoFixado != null) {
                      <span class="text-sm font-medium text-green-600">
                        R$ {{ item.precoFixado | number:'1.2-2' }}
                      </span>
                    }
                  </div>
                </div>

                @if (item.pesoKg != null) {
                  <div class="mt-2 text-sm">
                    <span class="font-medium">Peso: </span>{{ item.pesoKg }} kg
                  </div>
                }
                @if (item.observacoesAtendimento) {
                  <p-divider styleClass="my-2" />
                  <div class="text-sm">
                    <span class="font-medium">Observações do atendimento: </span>
                    <span class="text-color-secondary">{{ item.observacoesAtendimento }}</span>
                  </div>
                }
                @if (item.recomendacoesTutor) {
                  <div class="text-sm mt-1">
                    <span class="font-medium">Recomendações ao tutor: </span>
                    <span class="text-color-secondary">{{ item.recomendacoesTutor }}</span>
                  </div>
                }
                @if (item.observacoes) {
                  <div class="text-sm mt-1">
                    <span class="font-medium">Obs. do agendamento: </span>
                    <span class="text-color-secondary">{{ item.observacoes }}</span>
                  </div>
                }
              </p-card>
            </ng-template>
          </p-timeline>
        }
      </p-card>
    }
  `
})
export class HistoricoPetComponent implements OnInit {
  private petService = inject(PetService);
  private route = inject(ActivatedRoute);

  tutorId!: string;
  petId!: string;
  pet: PetDto | null = null;
  historico: HistoricoAtendimentoDto[] = [];
  carregando = true;

  readonly especieLabels = EspecieLabels;
  readonly statusLabels = StatusAgendamentoLabels;

  ngOnInit(): void {
    this.tutorId = this.route.snapshot.paramMap.get('tutorId')!;
    this.petId = this.route.snapshot.paramMap.get('petId')!;

    this.petService.obterPorId(this.petId).subscribe({
      next: pet => {
        this.pet = pet;
        this.petService.historico(this.petId).subscribe({
          next: h => { this.historico = h; this.carregando = false; },
          error: () => { this.carregando = false; }
        });
      },
      error: () => { this.carregando = false; }
    });
  }

  statusColor(status: number): string {
    const map: Record<number, string> = {
      1: '#94a3b8', 2: '#3b82f6', 3: '#f97316', 4: '#22c55e', 5: '#ef4444'
    };
    return map[status] ?? '#94a3b8';
  }

  statusSeverity(status: number): TagSeverity {
    const map: Record<number, TagSeverity> = {
      1: 'secondary', 2: 'info', 3: 'warning', 4: 'success', 5: 'danger'
    };
    return map[status] ?? 'secondary';
  }
}
