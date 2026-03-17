import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextareaModule } from 'primeng/inputtextarea';
import { CheckboxModule } from 'primeng/checkbox';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { ServicoService } from '../../../../core/services/servico.service';
import { AtualizarServicoDto, CriarServicoDto, ServicoDto } from '../../../../core/models/servico.model';

@Component({
  selector: 'app-form-servico',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputTextModule, InputNumberModule, InputTextareaModule, CheckboxModule,
    ButtonModule, ToastModule, CardModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4 max-w-2xl mx-auto">
      <h2>{{ isEdicao ? 'Editar' : 'Novo' }} Serviço</h2>

      <p-card>
        <div class="flex flex-column gap-3">
          <div class="field">
            <label class="font-semibold">Nome *</label>
            <input pInputText [(ngModel)]="form.nome" class="w-full mt-1"
                   placeholder="Ex: Banho e Tosa" maxlength="200" />
          </div>

          <div class="field">
            <label class="font-semibold">Descrição</label>
            <textarea pInputTextarea [(ngModel)]="form.descricao"
                      rows="3" class="w-full mt-1"></textarea>
          </div>

          <div class="grid">
            <div class="col-6 field">
              <label class="font-semibold">Preço (R$) *</label>
              <p-inputNumber [(ngModel)]="form.preco" mode="decimal"
                             locale="pt-BR" [minFractionDigits]="2" [min]="0"
                             class="w-full mt-1" />
            </div>
            <div class="col-6 field">
              <label class="font-semibold">Duração (min) *</label>
              <p-inputNumber [(ngModel)]="form.duracaoMinutos"
                             [min]="15" [max]="480" class="w-full mt-1" />
            </div>
          </div>

          @if (isEdicao) {
            <div class="field-checkbox">
              <p-checkbox [(ngModel)]="formAtualizar.ativo" [binary]="true" inputId="ativo" />
              <label for="ativo" class="ml-2">Serviço ativo</label>
            </div>
          }

          <div class="flex justify-content-end gap-2 mt-2">
            <p-button label="Cancelar" severity="secondary" (onClick)="voltar()" />
            <p-button [label]="isEdicao ? 'Salvar' : 'Criar'" icon="pi pi-save"
                      [loading]="salvando()"
                      [disabled]="!form.nome || form.preco < 0 || form.duracaoMinutos < 15"
                      (onClick)="salvar()" />
          </div>
        </div>
      </p-card>
    </div>
  `
})
export class FormServicoComponent implements OnInit {
  private svc = inject(ServicoService);
  private router = inject(Router);
  private route = inject(ActivatedRoute);
  private msg = inject(MessageService);

  isEdicao = false;
  servicoId = '';
  salvando = signal(false);

  form: CriarServicoDto = { nome: '', descricao: null, preco: 0, duracaoMinutos: 60 };
  formAtualizar: AtualizarServicoDto = { ...this.form, ativo: true };

  ngOnInit() {
    this.servicoId = this.route.snapshot.paramMap.get('id') ?? '';
    if (this.servicoId) {
      this.isEdicao = true;
      this.svc.obterPorId(this.servicoId).subscribe({
        next: (s: ServicoDto) => {
          this.form = { nome: s.nome, descricao: s.descricao, preco: s.preco, duracaoMinutos: s.duracaoMinutos };
          this.formAtualizar = { ...this.form, ativo: s.ativo };
        }
      });
    }
  }

  salvar() {
    this.salvando.set(true);

    const obs$ = this.isEdicao
      ? this.svc.atualizar(this.servicoId, { ...this.form, ativo: this.formAtualizar.ativo })
      : this.svc.criar(this.form);

    obs$.subscribe({
      next: () => {
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: `Serviço ${this.isEdicao ? 'atualizado' : 'criado'}.` });
        setTimeout(() => this.router.navigate(['/admin/servicos']), 1200);
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar.' });
      }
    });
  }

  voltar() { this.router.navigate(['/admin/servicos']); }
}
