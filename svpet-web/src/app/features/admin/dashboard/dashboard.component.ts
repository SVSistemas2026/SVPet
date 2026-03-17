import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { TableModule } from 'primeng/table';
import { TagModule } from 'primeng/tag';
import { ButtonModule } from 'primeng/button';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { DashboardService } from '../../../core/services/dashboard.service';
import { DashboardAdminDto } from '../../../core/models/dashboard.model';

@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, CardModule, TableModule, TagModule, ButtonModule, ProgressSpinnerModule],
  template: `
    @if (carregando()) {
      <div class="flex justify-content-center align-items-center" style="height:60vh">
        <p-progressSpinner strokeWidth="3" />
      </div>
    } @else if (dados()) {
      <div class="p-4">
        <div class="flex align-items-center justify-content-between mb-4">
          <h2 class="m-0">Painel Administrativo</h2>
          <small class="text-color-secondary">Atualizado agora</small>
        </div>

        <!-- KPIs Agendamentos -->
        <div class="grid mb-4">
          <div class="col-6 md:col-3">
            <p-card styleClass="text-center border-left-3 border-blue-400">
              <p class="text-color-secondary text-sm m-0">Hoje</p>
              <p class="text-4xl font-bold text-blue-600 m-0">{{ dados()!.agendamentosHoje }}</p>
              <p class="text-xs text-color-secondary m-0">agendamentos</p>
            </p-card>
          </div>
          <div class="col-6 md:col-3">
            <p-card styleClass="text-center border-left-3 border-indigo-400">
              <p class="text-color-secondary text-sm m-0">Semana</p>
              <p class="text-4xl font-bold text-indigo-600 m-0">{{ dados()!.agendamentosSemana }}</p>
              <p class="text-xs text-color-secondary m-0">agendamentos</p>
            </p-card>
          </div>
          <div class="col-6 md:col-3">
            <p-card styleClass="text-center border-left-3 border-orange-400">
              <p class="text-color-secondary text-sm m-0">Aguardando</p>
              <p class="text-4xl font-bold text-orange-600 m-0">{{ dados()!.agendamentosPendentesAprovacao }}</p>
              <p class="text-xs text-color-secondary m-0">pendentes</p>
            </p-card>
          </div>
          <div class="col-6 md:col-3">
            <p-card styleClass="text-center border-left-3 border-purple-400">
              <p class="text-color-secondary text-sm m-0">Em andamento</p>
              <p class="text-4xl font-bold text-purple-600 m-0">{{ dados()!.agendamentosEmExecucao }}</p>
              <p class="text-xs text-color-secondary m-0">em execução</p>
            </p-card>
          </div>
        </div>

        <!-- KPIs Financeiro + Cadastros -->
        <div class="grid mb-4">
          <div class="col-12 md:col-4">
            <p-card styleClass="border-left-3 border-green-500">
              <div class="flex align-items-center justify-content-between">
                <div>
                  <p class="text-color-secondary text-sm m-0">Receita do Mês</p>
                  <p class="text-2xl font-bold text-green-600 m-0">
                    {{ dados()!.receitaMes | currency:'BRL':'symbol':'1.2-2' }}
                  </p>
                  <p class="text-xs text-color-secondary m-0">
                    Despesas: {{ dados()!.despesasMes | currency:'BRL':'symbol':'1.2-2' }}
                  </p>
                </div>
                <i class="pi pi-dollar text-green-400 text-4xl"></i>
              </div>
            </p-card>
          </div>
          <div class="col-12 md:col-4">
            <p-card [styleClass]="'border-left-3 ' + (dados()!.saldoMes >= 0 ? 'border-teal-500' : 'border-red-500')">
              <div class="flex align-items-center justify-content-between">
                <div>
                  <p class="text-color-secondary text-sm m-0">Saldo do Mês</p>
                  <p class="text-2xl font-bold m-0"
                     [class]="dados()!.saldoMes >= 0 ? 'text-teal-600' : 'text-red-600'">
                    {{ dados()!.saldoMes | currency:'BRL':'symbol':'1.2-2' }}
                  </p>
                </div>
                <i [class]="'pi text-4xl ' + (dados()!.saldoMes >= 0 ? 'pi-trending-up text-teal-400' : 'pi-trending-down text-red-400')"></i>
              </div>
            </p-card>
          </div>
          <div class="col-6 md:col-2">
            <p-card styleClass="text-center border-left-3 border-cyan-400">
              <p class="text-color-secondary text-sm m-0">Tutores</p>
              <p class="text-3xl font-bold text-cyan-600 m-0">{{ dados()!.tutoresAtivos }}</p>
              <p class="text-xs text-color-secondary m-0">ativos</p>
            </p-card>
          </div>
          <div class="col-6 md:col-2">
            <p-card styleClass="text-center border-left-3 border-pink-400">
              <p class="text-color-secondary text-sm m-0">Pets Atendidos</p>
              <p class="text-3xl font-bold text-pink-600 m-0">{{ dados()!.petsAtendidosMes }}</p>
              <p class="text-xs text-color-secondary m-0">este mês</p>
            </p-card>
          </div>
        </div>

        <!-- Tabelas rápidas -->
        <div class="grid">
          <!-- Próximos agendamentos -->
          <div class="col-12 lg:col-7">
            <p-card>
              <ng-template pTemplate="header">
                <div class="flex align-items-center justify-content-between px-3 pt-3">
                  <span class="font-semibold">Próximos Agendamentos</span>
                  <p-button label="Ver todos" size="small" [text]="true"
                            routerLink="/admin/agenda" />
                </div>
              </ng-template>
              <p-table [value]="dados()!.proximosAgendamentos" responsiveLayout="scroll"
                       emptyMessage="Nenhum agendamento próximo.">
                <ng-template pTemplate="body" let-a>
                  <tr>
                    <td class="text-sm">{{ a.dataHoraInicio | date:'dd/MM HH:mm' }}</td>
                    <td>
                      <span class="font-medium">{{ a.petNome }}</span>
                      <span class="text-color-secondary text-sm ml-1">· {{ a.tutorNome }}</span>
                    </td>
                    <td class="text-sm text-color-secondary">{{ a.servicoNome ?? '—' }}</td>
                    <td>
                      <p-tag [value]="a.statusLabel"
                             [severity]="a.statusLabel === 'Confirmado' ? 'success' : 'warning'" />
                    </td>
                  </tr>
                </ng-template>
              </p-table>
            </p-card>
          </div>

          <!-- Últimos lançamentos -->
          <div class="col-12 lg:col-5">
            <p-card>
              <ng-template pTemplate="header">
                <div class="flex align-items-center justify-content-between px-3 pt-3">
                  <span class="font-semibold">Últimos Lançamentos</span>
                  <p-button label="Ver todos" size="small" [text]="true"
                            routerLink="/admin/financeiro" />
                </div>
              </ng-template>
              <p-table [value]="dados()!.ultimosLancamentos" responsiveLayout="scroll"
                       emptyMessage="Nenhum lançamento.">
                <ng-template pTemplate="body" let-l>
                  <tr>
                    <td class="text-sm text-color-secondary">{{ l.dataLancamento | date:'dd/MM' }}</td>
                    <td class="text-sm">{{ l.descricao | slice:0:30 }}</td>
                    <td class="text-right font-semibold"
                        [class]="l.tipo === 1 ? 'text-green-600' : 'text-red-600'">
                      {{ l.valor | currency:'BRL':'symbol':'1.2-2' }}
                    </td>
                  </tr>
                </ng-template>
              </p-table>
            </p-card>
          </div>
        </div>
      </div>
    }
  `
})
export class AdminDashboardComponent implements OnInit {
  private svc = inject(DashboardService);

  dados = signal<DashboardAdminDto | null>(null);
  carregando = signal(true);

  ngOnInit() {
    this.svc.obterAdmin().subscribe({
      next: d => { this.dados.set(d); this.carregando.set(false); },
      error: () => this.carregando.set(false)
    });
  }
}
