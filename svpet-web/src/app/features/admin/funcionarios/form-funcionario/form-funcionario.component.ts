import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute, Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { DividerModule } from 'primeng/divider';
import { FuncionarioService } from '../../../../core/services/funcionario.service';
import { FuncionarioDto } from '../../../../core/models/funcionario.model';

@Component({
  selector: 'app-form-funcionario',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputTextModule, PasswordModule, ButtonModule, ToastModule, CardModule, DividerModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4 max-w-2xl mx-auto">
      <div class="flex align-items-center justify-content-between mb-3">
        <h2 class="m-0">{{ editando ? 'Editar Funcionário' : 'Novo Funcionário' }}</h2>
        <p-button label="Voltar" icon="pi pi-arrow-left" severity="secondary"
                  (onClick)="router.navigate(['/admin/funcionarios'])" />
      </div>

      <p-card>
        <div class="flex flex-column gap-3">

          <div class="field">
            <label class="font-semibold">Nome completo *</label>
            <input pInputText [(ngModel)]="form.nome" class="w-full mt-1" />
          </div>

          @if (!editando) {
            <div class="field">
              <label class="font-semibold">E-mail *</label>
              <input pInputText [(ngModel)]="form.email" type="email" class="w-full mt-1" />
            </div>

            <div class="field">
              <label class="font-semibold block mb-1">Senha inicial *</label>
              <p-password [(ngModel)]="form.senha" class="w-full" styleClass="w-full"
                          [toggleMask]="true" [feedback]="true" />
              <small class="text-color-secondary">Mín. 8 caracteres, letra maiúscula, número e caractere especial.</small>
            </div>

            <p-divider />
          }

          <div class="grid">
            <div class="col-12 md:col-6 field">
              <label class="font-semibold">Cargo</label>
              <input pInputText [(ngModel)]="form.cargo" class="w-full mt-1"
                     placeholder="Ex: Tosador, Veterinário" />
            </div>
            <div class="col-12 md:col-6 field">
              <label class="font-semibold">Especialidades</label>
              <input pInputText [(ngModel)]="form.especialidades" class="w-full mt-1"
                     placeholder="Banho,Tosa,Consulta" />
              <small class="text-color-secondary">Separadas por vírgula</small>
            </div>
          </div>

          <div class="flex justify-content-end gap-2 mt-2">
            <p-button label="Cancelar" severity="secondary"
                      (onClick)="router.navigate(['/admin/funcionarios'])" />
            <p-button [label]="editando ? 'Salvar' : 'Criar funcionário'" icon="pi pi-save"
                      [loading]="salvando()" (onClick)="salvar()" />
          </div>
        </div>
      </p-card>
    </div>
  `
})
export class FormFuncionarioComponent implements OnInit {
  private svc = inject(FuncionarioService);
  private route = inject(ActivatedRoute);
  readonly router = inject(Router);
  private msg = inject(MessageService);

  editando = false;
  salvando = signal(false);
  funcionarioId?: string;

  form = { nome: '', email: '', senha: '', cargo: '', especialidades: '' };

  ngOnInit() {
    this.funcionarioId = this.route.snapshot.paramMap.get('id') ?? undefined;
    this.editando = !!this.funcionarioId;
    if (this.editando) this.carregar();
  }

  carregar() {
    this.svc.obter(this.funcionarioId!).subscribe({
      next: (f: FuncionarioDto) => {
        this.form.nome           = f.nome;
        this.form.cargo          = f.cargo ?? '';
        this.form.especialidades = (f.especialidades ?? []).join(',');
      }
    });
  }

  salvar() {
    if (!this.form.nome.trim() || (!this.editando && (!this.form.email.trim() || !this.form.senha.trim()))) {
      this.msg.add({ severity: 'warn', summary: 'Preencha todos os campos obrigatórios.' });
      return;
    }
    this.salvando.set(true);

    const obs = this.editando
      ? this.svc.atualizar(this.funcionarioId!, {
          nome: this.form.nome.trim(),
          cargo: this.form.cargo.trim() || null,
          especialidades: this.form.especialidades.trim() || null
        })
      : this.svc.criar({
          nome: this.form.nome.trim(),
          email: this.form.email.trim(),
          senha: this.form.senha,
          cargo: this.form.cargo.trim() || null,
          especialidades: this.form.especialidades.trim() || null
        });

    obs.subscribe({
      next: () => {
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: this.editando ? 'Dados salvos.' : 'Funcionário criado!' });
        setTimeout(() => this.router.navigate(['/admin/funcionarios']), 800);
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? 'Erro ao salvar.' });
      }
    });
  }
}
