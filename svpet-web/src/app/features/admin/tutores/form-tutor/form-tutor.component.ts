import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { MessageService } from 'primeng/api';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { ButtonModule } from 'primeng/button';
import { ToastModule } from 'primeng/toast';
import { CardModule } from 'primeng/card';
import { TutorService } from '../../../../core/services/tutor.service';

@Component({
  selector: 'app-form-tutor',
  standalone: true,
  imports: [
    CommonModule, FormsModule,
    InputTextModule, PasswordModule, DropdownModule, ButtonModule, ToastModule, CardModule
  ],
  providers: [MessageService],
  template: `
    <p-toast />
    <div class="p-4" style="max-width:560px">
      <div class="flex align-items-center justify-content-between mb-3">
        <h2 class="m-0">Novo Tutor</h2>
        <p-button label="Voltar" icon="pi pi-arrow-left" severity="secondary"
                  (onClick)="router.navigate(['/admin/tutores'])" />
      </div>

      <p-card>
        <div class="flex flex-column gap-3">

          <div class="field">
            <label class="font-semibold block mb-1">Nome completo *</label>
            <input pInputText [(ngModel)]="form.nome" class="w-full"
                   placeholder="Nome do tutor" maxlength="200" />
          </div>

          <div class="field">
            <label class="font-semibold block mb-1">E-mail *</label>
            <input pInputText [(ngModel)]="form.email" type="email" class="w-full"
                   placeholder="email@exemplo.com" />
          </div>

          <div class="field">
            <label class="font-semibold block mb-1">Senha inicial *</label>
            <p-password [(ngModel)]="form.senha" class="w-full" styleClass="w-full"
                        [toggleMask]="true" [feedback]="true" />
            <small class="text-color-secondary">Mín. 8 caracteres, letra maiúscula, número e caractere especial.</small>
          </div>

          <div class="field">
            <label class="font-semibold block mb-1">Telefone</label>
            <input pInputText [(ngModel)]="form.telefone" class="w-full"
                   placeholder="(11) 99999-9999" maxlength="20" />
          </div>

          <div class="grid">
            <div class="col-8 field">
              <label class="font-semibold block mb-1">Cidade</label>
              <input pInputText [(ngModel)]="form.cidade" class="w-full"
                     placeholder="Ex: São Paulo" maxlength="100" />
            </div>
            <div class="col-4 field">
              <label class="font-semibold block mb-1">UF</label>
              <p-dropdown [options]="ufs" [(ngModel)]="form.estado"
                          placeholder="UF" styleClass="w-full" [showClear]="true" />
            </div>
          </div>

          <div class="flex justify-content-end gap-2 mt-2">
            <p-button label="Cancelar" severity="secondary"
                      (onClick)="router.navigate(['/admin/tutores'])" />
            <p-button label="Criar Tutor" icon="pi pi-save"
                      [loading]="salvando()"
                      [disabled]="!form.nome || !form.email || !form.senha"
                      (onClick)="salvar()" />
          </div>

        </div>
      </p-card>
    </div>
  `
})
export class FormTutorComponent {
  private svc = inject(TutorService);
  private msg = inject(MessageService);
  readonly router = inject(Router);

  salvando = signal(false);
  form = { nome: '', email: '', senha: '', telefone: '', cidade: '', estado: '' };

  readonly ufs = [
    'AC','AL','AP','AM','BA','CE','DF','ES','GO','MA',
    'MT','MS','MG','PA','PB','PR','PE','PI','RJ','RN',
    'RS','RO','RR','SC','SP','SE','TO'
  ];

  salvar() {
    if (!this.form.nome.trim() || !this.form.email.trim() || !this.form.senha) return;
    this.salvando.set(true);
    this.svc.criar({
      nome:     this.form.nome.trim(),
      email:    this.form.email.trim(),
      senha:    this.form.senha,
      telefone: this.form.telefone.trim() || null,
      cidade:   this.form.cidade.trim() || null,
      estado:   this.form.estado || null
    }).subscribe({
      next: () => {
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: 'Tutor criado com sucesso!' });
        setTimeout(() => this.router.navigate(['/admin/tutores']), 1200);
      },
      error: (err) => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? err?.error?.title ?? 'Erro ao criar tutor.' });
      }
    });
  }
}
