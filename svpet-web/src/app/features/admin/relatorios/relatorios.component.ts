import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { CardModule } from 'primeng/card';
import { ButtonModule } from 'primeng/button';
import { CalendarModule } from 'primeng/calendar';
import { DropdownModule } from 'primeng/dropdown';
import { TabViewModule } from 'primeng/tabview';
import { ToastModule } from 'primeng/toast';
import { DividerModule } from 'primeng/divider';
import { RelatorioService } from '../../../core/services/relatorio.service';

@Component({
  selector: 'app-relatorios',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    CardModule, ButtonModule, CalendarModule, DropdownModule,
    TabViewModule, ToastModule, DividerModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4">
      <h2>Relatórios</h2>
      <p class="text-color-secondary mt-0 mb-4">
        Os relatórios são exportados em formato <strong>CSV</strong> (abre no Excel/Google Sheets).
      </p>

      <p-tabView>

        <!-- ── Agendamentos ── -->
        <p-tabPanel header="Agendamentos">
          <p-card>
            <div class="flex flex-column gap-3 max-w-xl">
              <div class="grid">
                <div class="col-12 md:col-6 field">
                  <label class="font-semibold">Data início *</label>
                  <p-calendar [(ngModel)]="agd.dataInicio" dateFormat="dd/mm/yy"
                              [showIcon]="true" class="w-full mt-1" />
                </div>
                <div class="col-12 md:col-6 field">
                  <label class="font-semibold">Data fim *</label>
                  <p-calendar [(ngModel)]="agd.dataFim" dateFormat="dd/mm/yy"
                              [showIcon]="true" class="w-full mt-1" />
                </div>
              </div>

              <div class="field">
                <label class="font-semibold">Status (opcional)</label>
                <p-dropdown [options]="statusOpcoes" [(ngModel)]="agd.status"
                            optionLabel="label" optionValue="value"
                            placeholder="Todos" [showClear]="true" class="w-full mt-1" />
              </div>

              <p-divider />

              <div class="flex align-items-center gap-2">
                <p-button label="Baixar CSV" icon="pi pi-download"
                          [loading]="baixandoAgd()" (onClick)="baixarAgendamentos()" />
                <span class="text-sm text-color-secondary">
                  Inclui: data/hora, tutor, pet, serviço, valor, status
                </span>
              </div>
            </div>
          </p-card>
        </p-tabPanel>

        <!-- ── Financeiro ── -->
        <p-tabPanel header="Financeiro">
          <p-card>
            <div class="flex flex-column gap-3 max-w-xl">
              <div class="grid">
                <div class="col-12 md:col-6 field">
                  <label class="font-semibold">Mês/Ano *</label>
                  <p-calendar [(ngModel)]="fin.mes" view="month" dateFormat="mm/yy"
                              [showIcon]="true" class="w-full mt-1" />
                </div>
                <div class="col-12 md:col-6 field">
                  <label class="font-semibold">Tipo (opcional)</label>
                  <p-dropdown [options]="tipoOpcoes" [(ngModel)]="fin.tipo"
                              optionLabel="label" optionValue="value"
                              placeholder="Receitas e Despesas" [showClear]="true" class="w-full mt-1" />
                </div>
              </div>

              <p-divider />

              <div class="flex align-items-center gap-2">
                <p-button label="Baixar CSV" icon="pi pi-download"
                          [loading]="baixandoFin()" (onClick)="baixarFinanceiro()" />
                <span class="text-sm text-color-secondary">
                  Inclui: data, descrição, categoria, tipo, valor + resumo ao final
                </span>
              </div>
            </div>
          </p-card>
        </p-tabPanel>

        <!-- ── Histórico Pet ── -->
        <p-tabPanel header="Histórico de Pet">
          <p-card>
            <div class="flex flex-column gap-3 max-w-xl">
              <div class="field">
                <label class="font-semibold">ID do Pet *</label>
                <input class="w-full mt-1 p-inputtext" [(ngModel)]="pet.petId"
                       placeholder="Cole o UUID do pet" />
                <small class="text-color-secondary">
                  Encontre o ID na listagem de tutores → detalhe do pet.
                </small>
              </div>

              <p-divider />

              <div class="flex align-items-center gap-2">
                <p-button label="Baixar CSV" icon="pi pi-download"
                          [loading]="baixandoPet()" (onClick)="baixarAtendimentosPet()" />
                <span class="text-sm text-color-secondary">
                  Inclui: todos os atendimentos concluídos, peso, observações, recomendações
                </span>
              </div>
            </div>
          </p-card>
        </p-tabPanel>

      </p-tabView>
    </div>
  `
})
export class RelatoriosComponent {
  private svc = inject(RelatorioService);
  private msg = inject(MessageService);

  baixandoAgd = signal(false);
  baixandoFin = signal(false);
  baixandoPet = signal(false);

  agd = { dataInicio: new Date(new Date().getFullYear(), new Date().getMonth(), 1), dataFim: new Date(), status: null as number | null };
  fin = { mes: new Date(), tipo: null as number | null };
  pet = { petId: '' };

  statusOpcoes = [
    { label: 'Pendente',    value: 0 },
    { label: 'Confirmado',  value: 1 },
    { label: 'Em Execução', value: 2 },
    { label: 'Concluído',   value: 3 },
    { label: 'Cancelado',   value: 4 }
  ];

  tipoOpcoes = [
    { label: 'Receitas', value: 1 },
    { label: 'Despesas', value: 2 }
  ];

  baixarAgendamentos() {
    if (!this.agd.dataInicio || !this.agd.dataFim) {
      this.msg.add({ severity: 'warn', summary: 'Informe o período.' });
      return;
    }
    this.baixandoAgd.set(true);
    this.svc.baixarAgendamentos({
      dataInicio: this.toISODate(this.agd.dataInicio),
      dataFim:    this.toISODate(this.agd.dataFim),
      status:     this.agd.status ?? undefined
    }).subscribe({
      next: blob => {
        this.baixandoAgd.set(false);
        this.download(blob, `agendamentos_${this.toISODate(this.agd.dataInicio)}_${this.toISODate(this.agd.dataFim)}.csv`);
      },
      error: () => { this.baixandoAgd.set(false); this.msg.add({ severity: 'error', summary: 'Erro ao gerar relatório.' }); }
    });
  }

  baixarFinanceiro() {
    if (!this.fin.mes) { this.msg.add({ severity: 'warn', summary: 'Informe o mês.' }); return; }
    this.baixandoFin.set(true);
    const mes = this.fin.mes.getMonth() + 1;
    const ano = this.fin.mes.getFullYear();
    this.svc.baixarFinanceiro(mes, ano, this.fin.tipo ?? undefined).subscribe({
      next: blob => {
        this.baixandoFin.set(false);
        this.download(blob, `financeiro_${ano}${String(mes).padStart(2,'0')}.csv`);
      },
      error: () => { this.baixandoFin.set(false); this.msg.add({ severity: 'error', summary: 'Erro ao gerar relatório.' }); }
    });
  }

  baixarAtendimentosPet() {
    if (!this.pet.petId.trim()) { this.msg.add({ severity: 'warn', summary: 'Informe o ID do pet.' }); return; }
    this.baixandoPet.set(true);
    this.svc.baixarAtendimentosPet(this.pet.petId.trim()).subscribe({
      next: blob => {
        this.baixandoPet.set(false);
        this.download(blob, `atendimentos_pet.csv`);
      },
      error: () => { this.baixandoPet.set(false); this.msg.add({ severity: 'error', summary: 'Erro ao gerar relatório.' }); }
    });
  }

  private toISODate(d: Date): string {
    return d.toISOString().split('T')[0];
  }

  private download(blob: Blob, nome: string) {
    const url = URL.createObjectURL(blob);
    const a   = document.createElement('a');
    a.href    = url;
    a.download = nome;
    a.click();
    URL.revokeObjectURL(url);
  }
}
