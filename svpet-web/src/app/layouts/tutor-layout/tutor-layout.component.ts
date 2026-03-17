import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem { label: string; icon: string; routerLink: string; }

@Component({
  selector: 'app-tutor-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './tutor-layout.component.html',
  styles: [`:host { display: block; height: 100vh; overflow: hidden; }
    .sv-nav-link:hover { background: #1f2937 !important; color: #fff !important; }
    .sv-active { background-color: rgba(2,132,199,0.2) !important; color: #38bdf8 !important; }
    .sv-active:hover { background-color: rgba(2,132,199,0.3) !important; color: #7dd3fc !important; }
  `]
})
export class TutorLayoutComponent {
  readonly auth   = inject(AuthService);
  readonly router = inject(Router);

  collapsed = signal(false);
  readonly ano = new Date().getFullYear();

  readonly nav: NavItem[] = [
    { label: 'Início',       icon: 'pi pi-home',     routerLink: '/tutor/dashboard' },
    { label: 'Meu Perfil',   icon: 'pi pi-user',     routerLink: '/tutor/perfil' },
    { label: 'Meus Pets',    icon: 'pi pi-heart',    routerLink: '/tutor/pets' },
    { label: 'Agendamentos', icon: 'pi pi-calendar', routerLink: '/tutor/agenda' },
    { label: 'Blog & Dicas', icon: 'pi pi-book',     routerLink: '/tutor/blog' },
  ];

  get iniciais(): string {
    return (this.auth.usuario()?.nome ?? 'T').split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }

  tituloPagina(): string {
    const url = this.router.url;
    if (url.includes('perfil'))        return 'Meu Perfil';
    if (url.includes('pets/novo'))     return 'Cadastrar Pet';
    if (url.includes('pets') && url.includes('editar')) return 'Editar Pet';
    if (url.includes('pets'))          return 'Meus Pets';
    if (url.includes('agenda/novo'))   return 'Novo Agendamento';
    if (url.includes('agenda'))        return 'Meus Agendamentos';
    if (url.includes('blog'))          return 'Blog & Dicas';
    if (url.includes('dashboard'))     return 'Início';
    return 'SVPet';
  }

  toggleSidebar(): void { this.collapsed.update(v => !v); }

  logout(): void { this.auth.logout(); }
}
