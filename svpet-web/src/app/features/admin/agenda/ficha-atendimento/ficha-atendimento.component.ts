import { Component, inject, signal, OnInit, Input } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { MessageService } from 'primeng/api';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { ServicoService } from '../../../../core/services/servico.service';
import { FichaAtendimentoDto, SalvarFichaDto } from '../../../../core/models/servico.model';

@Component({
  selector: 'app-ficha-atendimento',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputNumberModule, InputTextareaModule, ButtonModule, ToastModule, CardModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <p-card header="Ficha de Atendimento">
      <div class="flex flex-column gap-3">
        <div class="field">
          <label class="font-semibold">Peso (kg)</label>
          <p-inputNumber [(ngModel)]="form.pesoKg" mode="decimal" locale="pt-BR"
                         [minFractionDigits]="1" [min]="0" [max]="100"
                         class="mt-1" [disabled]="readonly" />
        </div>

        <div class="field">
          <label class="font-semibold">Observações do Atendimento</label>
          <textarea pInputTextarea [(ngModel)]="form.observacoesAtendimento"
                    rows="4" class="w-full mt-1"
                    [disabled]="readonly"
                    placeholder="Comportamento, intercorrências..."></textarea>
        </div>

        <div class="field">
          <label class="font-semibold">Recomendações ao Tutor</label>
          <textarea pInputTextarea [(ngModel)]="form.recomendacoesTutor"
                    rows="3" class="w-full mt-1"
                    [disabled]="readonly"
                    placeholder="Próximos cuidados, produto recomendado..."></textarea>
        </div>

        @if (ficha()) {
          <div class="text-sm text-color-secondary">
            Última atualização: {{ ficha()!.updatedAt ?? ficha()!.createdAt | date:'dd/MM/yyyy HH:mm' }}
          </div>
        }

        @if (!readonly) {
          <div class="flex justify-content-end">
            <p-button label="Salvar Ficha" icon="pi pi-save"
                      [loading]="salvando()" (onClick)="salvar()" />
          </div>
        }
      </div>
    </p-card>
  `
})
export class FichaAtendimentoComponent implements OnInit {
  @Input({ required: true }) agendamentoId!: string;
  @Input() readonly = false;

  private svc = inject(ServicoService);
  private msg = inject(MessageService);

  ficha = signal<FichaAtendimentoDto | null>(null);
  salvando = signal(false);

  form: SalvarFichaDto = { pesoKg: null, observacoesAtendimento: null, recomendacoesTutor: null };

  ngOnInit() {
    this.svc.obterFicha(this.agendamentoId).subscribe({
      next: f => {
        this.ficha.set(f);
        this.form = {
          pesoKg: f.pesoKg,
          observacoesAtendimento: f.observacoesAtendimento,
          recomendacoesTutor: f.recomendacoesTutor
        };
      },
      error: (err) => {
        // 404 é esperado quando ainda não há ficha
        if (err.status !== 404)
          this.msg.add({ severity: 'error', summary: 'Erro ao carregar ficha.' });
      }
    });
  }

  salvar() {
    this.salvando.set(true);
    this.svc.salvarFicha(this.agendamentoId, this.form).subscribe({
      next: f => {
        this.ficha.set(f);
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: 'Ficha salva.' });
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar ficha.' });
      }
    });
  }
}
