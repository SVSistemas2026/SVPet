import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { Router, RouterLink } from '@angular/router';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    InputTextModule, PasswordModule, ButtonModule, MessageModule
  ],
  templateUrl: './login.component.html',
  styles: [`
    .login-page {
      display: flex; min-height: 100vh;
    }

    /* ── Painel esquerdo ── */
    .brand-panel {
      display: none;
      flex: 0 0 45%;
      background: linear-gradient(145deg, #0c1a2e 0%, #0c4a6e 55%, #0369a1 100%);
      position: relative; overflow: hidden;
    }
    @media (min-width: 900px) {
      .brand-panel { display: flex; align-items: center; justify-content: center; }
    }
    .brand-content { position: relative; z-index: 2; padding: 2.5rem; color: #fff; max-width: 400px; }

    .brand-logo-wrap {
      width: 76px; height: 76px;
      background: rgba(255,255,255,0.12);
      border: 1px solid rgba(255,255,255,0.2);
      border-radius: 18px;
      display: flex; align-items: center; justify-content: center;
      margin-bottom: 1.5rem;
      backdrop-filter: blur(8px);
    }
    .brand-logo-img { width: 50px; height: 50px; object-fit: contain; }

    .brand-name {
      font-size: 2.75rem; font-weight: 800; letter-spacing: -1.5px;
      margin: 0 0 .5rem; line-height: 1;
    }
    .brand-tagline {
      font-size: 1.0625rem; color: rgba(255,255,255,.72);
      margin: 0 0 2.25rem; line-height: 1.55;
    }

    .brand-features { display: flex; flex-direction: column; gap: .9rem; }
    .feature-row {
      display: flex; align-items: center; gap: .75rem;
      font-size: .9375rem; color: rgba(255,255,255,.88);
    }
    .feature-icon {
      width: 36px; height: 36px; flex-shrink: 0;
      background: rgba(56,189,248,.18);
      border-radius: 10px;
      display: flex; align-items: center; justify-content: center;
      color: #38bdf8; font-size: .95rem;
    }

    .brand-quote {
      margin-top: 2.25rem;
      padding: 1rem 1.25rem;
      background: rgba(255,255,255,.07);
      border-left: 3px solid #38bdf8;
      border-radius: 0 8px 8px 0;
    }
    .brand-quote p { margin: 0; font-size: .9rem; color: rgba(255,255,255,.7); font-style: italic; }

    /* Círculos decorativos */
    .bg-circle {
      position: absolute; border-radius: 50%;
      animation: pulse 8s ease-in-out infinite;
    }
    .bg-circle-1 { width: 380px; height: 380px; background: rgba(56,189,248,.07); top: -120px; right: -100px; }
    .bg-circle-2 { width: 260px; height: 260px; background: rgba(56,189,248,.06); bottom: -80px; left: -60px; animation-delay: 3s; }
    .bg-circle-3 { width: 160px; height: 160px; background: rgba(255,255,255,.04); top: 42%; right: 14%; animation-delay: 5s; }
    @keyframes pulse {
      0%, 100% { transform: scale(1); }
      50% { transform: scale(1.06); }
    }

    /* ── Painel direito ── */
    .form-panel {
      flex: 1; display: flex; flex-direction: column;
      align-items: center; justify-content: center;
      background: #f1f5f9; padding: 2rem 1rem;
      min-height: 100vh;
    }
    .form-wrapper {
      width: 100%; max-width: 420px;
      background: #fff;
      border-radius: 20px;
      padding: 2.5rem 2.25rem;
      box-shadow: 0 8px 40px rgba(0,0,0,.08), 0 2px 8px rgba(0,0,0,.04);
      animation: slideUp .45s ease-out;
    }
    @keyframes slideUp {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    /* Logo mobile */
    .mobile-brand {
      display: flex; align-items: center; gap: .75rem;
      justify-content: center; margin-bottom: 1.75rem;
    }
    .mobile-brand-name { font-size: 1.5rem; font-weight: 800; color: #0f172a; }
    @media (min-width: 900px) { .mobile-brand { display: none; } }

    /* Cabeçalho do form */
    .form-header { margin-bottom: 1.75rem; }
    .form-title { font-size: 1.625rem; font-weight: 700; color: #0f172a; margin: 0 0 .35rem; }
    .form-subtitle { font-size: .9375rem; color: #64748b; margin: 0; }

    /* Campos */
    .field-label { font-size: .875rem; font-weight: 600; color: #374151; }
    .field-input { font-size: 1rem !important; height: 44px; }

    /* Botão */
    .login-btn { height: 46px; font-size: 1rem !important; font-weight: 600 !important; }

    /* Cadastro */
    .form-register { text-align: center; font-size: .875rem; color: #6b7280; }
    .register-link { color: #0284c7; font-weight: 600; text-decoration: none; margin-left: .25rem; }
    .register-link:hover { text-decoration: underline; }

    /* Rodapé */
    .form-footer { margin-top: 1.5rem; font-size: .75rem; color: #94a3b8; text-align: center; }
  `]
})
export class LoginComponent {
  private fb = inject(FormBuilder);
  private auth = inject(AuthService);
  private router = inject(Router);

  carregando = false;
  erroGeral = '';
  readonly ano = new Date().getFullYear();

  form = this.fb.group({
    email: ['', [Validators.required, Validators.email]],
    senha: ['', [Validators.required]]
  });

  submit(): void {
    if (this.form.invalid) {
      this.form.markAllAsTouched();
      return;
    }

    this.carregando = true;
    this.erroGeral = '';

    const { email, senha } = this.form.value;

    this.auth.login({ email: email!, senha: senha! }).subscribe({
      next: res => {
        this.carregando = false;
        const perfil = res.usuario.perfil;
        const rota = perfil === 'Tutor' ? '/tutor' : '/admin';
        this.router.navigate([rota]);
      },
      error: err => {
        this.carregando = false;
        this.erroGeral = err?.error?.title ?? 'Email ou senha incorretos.';
      }
    });
  }

  get emailInvalido() {
    const c = this.form.get('email');
    return c?.invalid && c?.touched;
  }

  get senhaInvalida() {
    const c = this.form.get('senha');
    return c?.invalid && c?.touched;
  }
}
