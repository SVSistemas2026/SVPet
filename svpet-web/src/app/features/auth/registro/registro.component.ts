import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import {
  AbstractControl,
  FormBuilder,
  ReactiveFormsModule,
  ValidationErrors,
  Validators
} from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { CardModule } from 'primeng/card';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../../core/services/auth.service';

function senhasIguaisValidator(control: AbstractControl): ValidationErrors | null {
  const senha = control.get('senha')?.value;
  const confirmacao = control.get('confirmacaoSenha')?.value;
  return senha === confirmacao ? null : { senhasDivergentes: true };
}

@Component({
  selector: 'app-registro',
  standalone: true,
  imports: [
    CommonModule,
    ReactiveFormsModule,
    RouterLink,
    CardModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    MessageModule
  ],
  templateUrl: './registro.component.html'
})
export class RegistroComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  carregando = false;
  erros: string[] = [];

  form = this.fb.group(
    {
      nome: ['', [Validators.required, Validators.maxLength(150)]],
      email: ['', [Validators.required, Validators.email, Validators.maxLength(256)]],
      senha: [
        '',
        [
          Validators.required,
          Validators.minLength(8),
          Validators.pattern(/(?=.*[A-Z])(?=.*[a-z])(?=.*\d)(?=.*[^a-zA-Z\d])/)
        ]
      ],
      confirmacaoSenha: ['', Validators.required]
    },
    { validators: senhasIguaisValidator }
  );

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.carregando = true;
    this.erros = [];

    const v = this.form.value;
    this.auth
      .registrar({
        nome: v.nome!,
        email: v.email!,
        senha: v.senha!,
        confirmacaoSenha: v.confirmacaoSenha!
      })
      .subscribe({
        next: () => {
          this.carregando = false;
          this.router.navigate(['/tutor']);
        },
        error: err => {
          this.carregando = false;
          const body = err?.error;
          if (body?.erros) {
            this.erros = body.erros;
          } else {
            this.erros = [body?.title ?? 'Erro ao criar conta.'];
          }
        }
      });
  }

  campo(name: string) {
    return this.form.get(name);
  }

  invalido(name: string) {
    const c = this.campo(name);
    return c?.invalid && c?.touched;
  }
}
