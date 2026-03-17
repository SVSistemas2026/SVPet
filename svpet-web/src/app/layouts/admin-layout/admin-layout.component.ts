import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterLink, RouterLinkActive, RouterOutlet, Router } from '@angular/router';
import { AuthService } from '../../core/services/auth.service';

interface NavItem  { label: string; icon: string; routerLink: string; }
interface NavEntry { label: string; icon: string; id?: string; routerLink?: string; items?: NavItem[]; }

@Component({
  selector: 'app-admin-layout',
  standalone: true,
  imports: [CommonModule, RouterOutlet, RouterLink, RouterLinkActive],
  templateUrl: './admin-layout.component.html',
  styles: [`:host { display: block; height: 100vh; overflow: hidden; }
    .sv-nav-link:hover, .sv-nav-btn:hover { background: #1f2937 !important; color: #fff !important; }
    .sv-active { background-color: rgba(2,132,199,0.2) !important; color: #38bdf8 !important; }
    .sv-active:hover { background-color: rgba(2,132,199,0.3) !important; color: #7dd3fc !important; }
  `]
})
export class AdminLayoutComponent {
  readonly auth   = inject(AuthService);
  readonly router = inject(Router);

  collapsed = signal(false);
  expanded  = signal<Set<string>>(new Set(['atendimento']));

  readonly nav: NavEntry[] = [
    { label: 'Dashboard',   icon: 'pi pi-home',       routerLink: '/admin/dashboard' },
    { id: 'atendimento', label: 'Atendimento', icon: 'pi pi-calendar',
      items: [
        { label: 'Agendamentos', icon: 'pi pi-list',      routerLink: '/admin/agenda' },
        { label: 'Clubinho',     icon: 'pi pi-star',      routerLink: '/admin/agenda/recorrentes' },
        { label: 'Configuração', icon: 'pi pi-sliders-h', routerLink: '/admin/agenda/configuracao' },
        { label: 'Bloqueios',    icon: 'pi pi-ban',       routerLink: '/admin/agenda/bloqueios' },
      ]
    },
    { label: 'Clientes', icon: 'pi pi-heart', routerLink: '/admin/clientes' },
    { id: 'cadastros', label: 'Cadastros', icon: 'pi pi-database',
      items: [
        { label: 'Tutores',      icon: 'pi pi-users',     routerLink: '/admin/tutores' },
        { label: 'Funcionários', icon: 'pi pi-id-card',   routerLink: '/admin/funcionarios' },
        { label: 'Serviços',     icon: 'pi pi-briefcase', routerLink: '/admin/servicos' },
      ]
    },
    { id: 'financeiro', label: 'Financeiro', icon: 'pi pi-dollar',
      items: [
        { label: 'Dashboard',   icon: 'pi pi-chart-bar', routerLink: '/admin/financeiro/dashboard' },
        { label: 'Lançamentos', icon: 'pi pi-list',      routerLink: '/admin/financeiro' },
        { label: 'Categorias',  icon: 'pi pi-tags',      routerLink: '/admin/financeiro/categorias' },
      ]
    },
    { id: 'conteudo', label: 'Conteúdo', icon: 'pi pi-book',
      items: [{ label: 'Blog', icon: 'pi pi-pencil', routerLink: '/admin/blog' }]
    },
    { id: 'notificacoes', label: 'Notificações', icon: 'pi pi-bell',
      items: [
        { label: 'WhatsApp',  icon: 'pi pi-whatsapp',  routerLink: '/admin/notificacoes/configuracao' },
        { label: 'Templates', icon: 'pi pi-file-edit', routerLink: '/admin/notificacoes/templates' },
        { label: 'Logs',      icon: 'pi pi-history',   routerLink: '/admin/notificacoes/logs' },
      ]
    },
    { label: 'Relatórios', icon: 'pi pi-chart-line', routerLink: '/admin/relatorios' },
  ];

  get iniciais(): string {
    return (this.auth.usuario()?.nome ?? 'A').split(' ').slice(0, 2).map(n => n[0]).join('').toUpperCase();
  }

  tituloPagina(): string {
    const url = this.router.url;
    if (url.includes('agenda/configuracao'))  return 'Configuração da Agenda';
    if (url.includes('agenda/bloqueios'))     return 'Bloqueios';
    if (url.includes('agenda/novo'))          return 'Novo Agendamento';
    if (url.includes('agenda/recorrentes'))   return 'Clubinho — Recorrentes';
    if (url.includes('agenda'))              return 'Agendamentos';
    if (url.includes('clientes/novo'))       return 'Novo Cliente';
    if (url.includes('clientes'))            return 'Clientes';
    if (url.includes('tutores/novo'))        return 'Novo Tutor';
    if (url.includes('/pets/novo'))          return 'Novo Pet';
    if (url.includes('/pets/'))             return 'Prontuário do Pet';
    if (url.includes('tutores'))             return 'Tutores';
    if (url.includes('funcionarios'))        return 'Funcionários';
    if (url.includes('servicos'))            return 'Serviços';
    if (url.includes('financeiro/dashboard'))return 'Financeiro – Dashboard';
    if (url.includes('financeiro/categorias'))return 'Categorias Financeiras';
    if (url.includes('financeiro'))          return 'Lançamentos';
    if (url.includes('notificacoes/configuracao')) return 'Config. WhatsApp';
    if (url.includes('notificacoes/templates'))    return 'Templates de Notificação';
    if (url.includes('notificacoes/logs'))         return 'Logs de Notificação';
    if (url.includes('blog'))               return 'Blog';
    if (url.includes('relatorios'))         return 'Relatórios';
    if (url.includes('dashboard'))          return 'Dashboard';
    return 'SVPet';
  }

  toggleSidebar(): void { this.collapsed.update(v => !v); }

  toggleGroup(id: string): void {
    const s = new Set(this.expanded());
    s.has(id) ? s.delete(id) : s.add(id);
    this.expanded.set(s);
  }

  isExpanded(id: string): boolean { return this.expanded().has(id); }

  readonly ano = new Date().getFullYear();

  logout(): void { this.auth.logout(); }
}
