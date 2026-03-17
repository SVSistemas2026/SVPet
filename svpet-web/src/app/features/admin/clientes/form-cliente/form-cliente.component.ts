import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { DropdownModule } from 'primeng/dropdown';
import { CalendarModule } from 'primeng/calendar';
import { CheckboxModule } from 'primeng/checkbox';
import { DividerModule } from 'primeng/divider';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { ClienteService } from '../../../../core/services/cliente.service';
import { Especie, EspecieLabels } from '../../../../core/models/pet.model';

@Component({
  selector: 'app-form-cliente',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, PasswordModule,
    DropdownModule, CalendarModule, CheckboxModule,
    DividerModule, ToastModule
  ],
  providers: [MessageService],
  styles: [`
    .painel {
      background: var(--surface-0);
      border: 1px solid var(--surface-border);
      border-radius: 10px;
      padding: 1.5rem;
    }
    .painel-titulo {
      font-size: 1rem;
      font-weight: 700;
      margin-bottom: 1.25rem;
      display: flex;
      align-items: center;
      gap: 0.5rem;
    }
    .painel-titulo i { font-size: 1.1rem; }
    .field { display: flex; flex-direction: column; gap: 0.25rem; }
    .req { color: var(--red-500); }
  `],
  template: `
    <p-toast />

    <div class="flex align-items-center gap-2 mb-4">
      <a routerLink="/admin/clientes">
        <p-button icon="pi pi-arrow-left" severity="secondary" [text]="true" label="Voltar" />
      </a>
      <h2 class="m-0">Novo Cliente</h2>
    </div>

    <form [formGroup]="form" (ngSubmit)="salvar()">
      <div class="grid">

        <!-- ── Coluna esquerda: Pet ───────────────────────────────────────── -->
        <div class="col-12 lg:col-6">
          <div class="painel">
            <div class="painel-titulo">
              <i class="pi pi-heart text-primary"></i>
              Dados do Pet
            </div>

            <div class="flex flex-column gap-3" formGroupName="pet">

              <div class="grid">
                <div class="col-12 md:col-7 field">
                  <label class="font-medium">Nome <span class="req">*</span></label>
                  <input pInputText formControlName="nomePet" placeholder="Ex: Rex" class="w-full"
                         [class.ng-invalid]="inv('pet.nomePet')" />
                  @if (inv('pet.nomePet')) {
                    <small class="p-error">Nome do pet é obrigatório.</small>
                  }
                </div>
                <div class="col-12 md:col-5 field">
                  <label class="font-medium">Espécie <span class="req">*</span></label>
                  <p-dropdown formControlName="especie" [options]="especieOpcoes"
                              optionLabel="label" optionValue="value"
                              placeholder="Selecione" styleClass="w-full"
                              [class.ng-invalid]="inv('pet.especie')" />
                  @if (inv('pet.especie')) {
                    <small class="p-error">Selecione a espécie.</small>
                  }
                </div>
              </div>

              <div class="grid">
                <div class="col-12 md:col-6 field">
                  <label class="font-medium">Raça</label>
                  <input pInputText formControlName="raca" placeholder="Ex: Labrador" class="w-full" />
                </div>
                <div class="col-12 md:col-6 field">
                  <label class="font-medium">Data de Nascimento <span class="req">*</span></label>
                  <p-calendar formControlName="dataNascimento"
                              dateFormat="dd/mm/yy" [maxDate]="hoje"
                              [showIcon]="true" styleClass="w-full" inputStyleClass="w-full"
                              placeholder="DD/MM/AAAA"
                              [class.ng-invalid]="inv('pet.dataNascimento')" />
                  @if (inv('pet.dataNascimento')) {
                    <small class="p-error">Data de nascimento é obrigatória.</small>
                  }
                </div>
              </div>

              <p-divider styleClass="my-1" />

              <div class="grid">
                <div class="col-12 md:col-6 field">
                  <label class="font-medium">Última Vacina</label>
                  <p-calendar formControlName="ultimaVacina"
                              dateFormat="dd/mm/yy" [maxDate]="hoje"
                              [showIcon]="true" styleClass="w-full" inputStyleClass="w-full"
                              placeholder="DD/MM/AAAA (opcional)" />
                </div>
                <div class="col-12 md:col-6 field">
                  <label class="font-medium">Último Vermífugo</label>
                  <p-calendar formControlName="ultimoVermifugo"
                              dateFormat="dd/mm/yy" [maxDate]="hoje"
                              [showIcon]="true" styleClass="w-full" inputStyleClass="w-full"
                              placeholder="DD/MM/AAAA (opcional)" />
                </div>
              </div>

              <div class="flex align-items-center gap-2 mt-1">
                <p-checkbox formControlName="clubinho" [binary]="true" inputId="clubinho" />
                <label for="clubinho" class="font-medium cursor-pointer">
                  Participa do Clubinho
                </label>
              </div>

            </div>
          </div>
        </div>

        <!-- ── Coluna direita: Tutor ──────────────────────────────────────── -->
        <div class="col-12 lg:col-6">
          <div class="painel">
            <div class="painel-titulo">
              <i class="pi pi-user text-primary"></i>
              Dados do Tutor (Responsável)
            </div>

            <div class="flex flex-column gap-3" formGroupName="tutor">

              <div class="field">
                <label class="font-medium">Nome completo <span class="req">*</span></label>
                <input pInputText formControlName="nomeTutor" placeholder="Nome do tutor" class="w-full"
                       [class.ng-invalid]="inv('tutor.nomeTutor')" />
                @if (inv('tutor.nomeTutor')) {
                  <small class="p-error">Nome é obrigatório.</small>
                }
              </div>

              <div class="field">
                <label class="font-medium">E-mail <span class="req">*</span></label>
                <input pInputText formControlName="email" type="email" placeholder="email@exemplo.com"
                       class="w-full" [class.ng-invalid]="inv('tutor.email')" />
                @if (inv('tutor.email')) {
                  <small class="p-error">E-mail válido é obrigatório.</small>
                }
              </div>

              <div class="field">
                <label class="font-medium">Senha inicial <span class="req">*</span></label>
                <p-password formControlName="senha" class="w-full" styleClass="w-full"
                            [toggleMask]="true" [feedback]="true"
                            [class.ng-invalid]="inv('tutor.senha')" />
                <small class="text-color-secondary">Mín. 8 caracteres, maiúscula, número e símbolo.</small>
                @if (inv('tutor.senha')) {
                  <small class="p-error">Senha é obrigatória.</small>
                }
              </div>

              <div class="field">
                <label class="font-medium">Telefone</label>
                <input pInputText formControlName="telefone" placeholder="(11) 99999-9999"
                       class="w-full" maxlength="20" />
              </div>

              <div class="grid">
                <div class="col-8 field">
                  <label class="font-medium">Cidade</label>
                  <input pInputText formControlName="cidade" placeholder="Ex: São Paulo"
                         class="w-full" maxlength="100" />
                </div>
                <div class="col-4 field">
                  <label class="font-medium">UF</label>
                  <p-dropdown formControlName="estado" [options]="ufs"
                              placeholder="UF" styleClass="w-full" [showClear]="true" />
                </div>
              </div>

            </div>
          </div>
        </div>

      </div>

      <!-- Ações -->
      <div class="flex justify-content-end gap-2 mt-4">
        <a routerLink="/admin/clientes">
          <p-button label="Cancelar" severity="secondary" [outlined]="true" type="button" />
        </a>
        <p-button label="Cadastrar Cliente" icon="pi pi-save"
                  type="submit" [loading]="salvando()" />
      </div>

    </form>
  `
})
export class FormClienteComponent {
  private fb   = inject(FormBuilder);
  private svc  = inject(ClienteService);
  private msg  = inject(MessageService);
  private router = inject(Router);

  salvando = signal(false);
  readonly hoje = new Date();

  readonly especieOpcoes = Object.entries(EspecieLabels).map(([v, l]) => ({ label: l, value: Number(v) }));
  readonly ufs = ['AC','AL','AP','AM','BA','CE','DF','ES','GO','MA','MT','MS','MG',
                  'PA','PB','PR','PE','PI','RJ','RN','RS','RO','RR','SC','SP','SE','TO'];

  form = this.fb.group({
    pet: this.fb.group({
      nomePet:        ['', [Validators.required, Validators.maxLength(100)]],
      especie:        [null as Especie | null, Validators.required],
      raca:           [''],
      dataNascimento: [null as Date | null, Validators.required],
      ultimaVacina:   [null as Date | null],
      ultimoVermifugo:[null as Date | null],
      clubinho:       [false]
    }),
    tutor: this.fb.group({
      nomeTutor: ['', [Validators.required, Validators.maxLength(200)]],
      email:     ['', [Validators.required, Validators.email]],
      senha:     ['', Validators.required],
      telefone:  [''],
      cidade:    [''],
      estado:    [null as string | null]
    })
  });

  inv(path: string): boolean {
    const c = this.form.get(path);
    return !!(c?.invalid && c?.touched);
  }

  salvar(): void {
    if (this.form.invalid) { this.form.markAllAsTouched(); return; }
    this.salvando.set(true);

    const p = this.form.value.pet!;
    const t = this.form.value.tutor!;
    const toDateOnly = (d: Date | null | undefined) => d ? (d as Date).toISOString().split('T')[0] : null;

    this.svc.criar({
      nomeTutor:      t.nomeTutor!,
      email:          t.email!,
      senha:          t.senha!,
      telefone:       t.telefone || null,
      cidade:         t.cidade || null,
      estado:         t.estado || null,
      nomePet:        p.nomePet!,
      especie:        p.especie!,
      raca:           p.raca || null,
      dataNascimento: toDateOnly(p.dataNascimento)!,
      clubinho:       p.clubinho ?? false,
      ultimaVacina:   toDateOnly(p.ultimaVacina),
      ultimoVermifugo:toDateOnly(p.ultimoVermifugo)
    }).subscribe({
      next: () => {
        this.salvando.set(false);
        this.msg.add({ severity: 'success', summary: 'Cliente cadastrado com sucesso!', life: 2500 });
        setTimeout(() => this.router.navigate(['/admin/clientes']), 1500);
      },
      error: err => {
        this.salvando.set(false);
        this.msg.add({ severity: 'error', summary: err?.error?.detail ?? err?.error?.title ?? 'Erro ao cadastrar cliente.', life: 4000 });
      }
    });
  }
}
