import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { TagModule } from 'primeng/tag';
import { TableModule } from 'primeng/table';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DashboardService } from '../../../core/services/dashboard.service';
import { DashboardTutorDto } from '../../../core/models/dashboard.model';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-tutor-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, CardModule, ButtonModule, TagModule, TableModule, ProgressSpinnerModule],
  template: `
    @if (carregando()) {
      <div class="flex justify-content-center align-items-center" style="height:60vh">
        <p-progressSpinner strokeWidth="3" />
      </div>
    } @else {
      <div class="p-4 max-w-4xl mx-auto">
        <h2 class="mb-1">Olá, {{ auth.usuario()?.nome?.split(' ')![0] }}! 👋</h2>
        <p class="text-color-secondary mt-0 mb-4">Bem-vindo ao SvPet</p>

        <!-- KPIs -->
        <div class="grid mb-4">
          <div class="col-4">
            <p-card styleClass="text-center border-left-3 border-primary">
              <p class="text-color-secondary text-sm m-0">Meus Pets</p>
              <p class="text-4xl font-bold text-primary m-0">{{ dados()?.totalPets ?? 0 }}</p>
            </p-card>
          </div>
          <div class="col-4">
            <p-card styleClass="text-center border-left-3 border-orange-400">
              <p class="text-color-secondary text-sm m-0">Pendentes</p>
              <p class="text-4xl font-bold text-orange-500 m-0">{{ dados()?.agendamentosPendentes ?? 0 }}</p>
            </p-card>
          </div>
          <div class="col-4">
            <p-card styleClass="text-center border-left-3 border-green-400">
              <p class="text-color-secondary text-sm m-0">Confirmados</p>
              <p class="text-4xl font-bold text-green-600 m-0">{{ dados()?.agendamentosConfirmados ?? 0 }}</p>
            </p-card>
          </div>
        </div>

        <!-- Próximos -->
        <p-card class="mb-4">
          <ng-template pTemplate="header">
            <div class="flex align-items-center justify-content-between px-3 pt-3">
              <span class="font-semibold">Próximos Agendamentos</span>
              <p-button label="Ver todos" size="small" [text]="true"
                        routerLink="/tutor/agenda" />
            </div>
          </ng-template>
          @if (dados()?.proximosAgendamentos?.length) {
            <p-table [value]="dados()!.proximosAgendamentos" responsiveLayout="scroll">
              <ng-template pTemplate="body" let-a>
                <tr>
                  <td class="font-medium">{{ a.dataHoraInicio | date:'dd/MM/yyyy HH:mm' }}</td>
                  <td>{{ a.petNome }}</td>
                  <td class="text-color-secondary">{{ a.servicoNome ?? 'Sem serviço definido' }}</td>
                  <td>
                    <p-tag [value]="a.statusLabel"
                           [severity]="a.statusLabel === 'Confirmado' ? 'success' : 'warning'" />
                  </td>
                </tr>
              </ng-template>
            </p-table>
          } @else {
            <p class="text-center text-color-secondary p-4 m-0">Nenhum agendamento futuro.</p>
          }
        </p-card>

        <!-- Ações rápidas -->
        <p-card header="Ações Rápidas">
          <div class="flex flex-wrap gap-3">
            <p-button label="Novo Agendamento" icon="pi pi-calendar-plus"
                      routerLink="/tutor/agenda/novo" />
            <p-button label="Meus Pets" icon="pi pi-heart" severity="secondary"
                      routerLink="/tutor/pets" />
            <p-button label="Blog & Dicas" icon="pi pi-book" severity="secondary"
                      routerLink="/tutor/blog" />
          </div>
        </p-card>
      </div>
    }
  `
})
export class DashboardComponent implements OnInit {
  private svc = inject(DashboardService);
  readonly auth = inject(AuthService);

  dados = signal<DashboardTutorDto | null>(null);
  carregando = signal(true);

  ngOnInit() {
    this.svc.obterTutor().subscribe({
      next: d => { this.dados.set(d); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }
}
