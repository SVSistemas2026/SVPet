import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { roleGuard } from './core/guards/role.guard';

export const APP_ROUTES: Routes = [
  { path: '', redirectTo: 'autenticacao/login', pathMatch: 'full' },

  {
    path: 'autenticacao',
    loadChildren: () =>
      import('./features/auth/auth.routes').then(m => m.AUTH_ROUTES)
  },

  // ── Área do Tutor ─────────────────────────────────────────────────────────
  {
    path: 'tutor',
    loadComponent: () =>
      import('./layouts/tutor-layout/tutor-layout.component').then(m => m.TutorLayoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Tutor'] },
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/tutor/dashboard/dashboard.component').then(m => m.DashboardComponent)
      },
      // Módulo 02
      {
        path: 'perfil',
        loadComponent: () =>
          import('./features/tutor/perfil/perfil.component').then(m => m.PerfilComponent)
      },
      {
        path: 'pets',
        loadComponent: () =>
          import('./features/tutor/pets/lista-pets/lista-pets.component').then(m => m.ListaPetsComponent)
      },
      {
        path: 'pets/novo',
        loadComponent: () =>
          import('./features/tutor/pets/form-pet/form-pet.component').then(m => m.FormPetComponent)
      },
      {
        path: 'pets/:id/editar',
        loadComponent: () =>
          import('./features/tutor/pets/form-pet/form-pet.component').then(m => m.FormPetComponent)
      },
      // Módulo 07
      {
        path: 'blog',
        loadComponent: () =>
          import('./features/tutor/blog/lista-blog/lista-blog.component')
            .then(m => m.ListaBlogComponent)
      },
      {
        path: 'blog/:slug',
        loadComponent: () =>
          import('./features/tutor/blog/detalhe-post/detalhe-post.component')
            .then(m => m.DetalhePostComponent)
      },
      // Módulo 03
      {
        path: 'agenda',
        loadComponent: () =>
          import('./features/tutor/agenda/meus-agendamentos/meus-agendamentos.component')
            .then(m => m.MeusAgendamentosComponent)
      },
      {
        path: 'agenda/novo',
        loadComponent: () =>
          import('./features/tutor/agenda/novo-agendamento/novo-agendamento.component')
            .then(m => m.NovoAgendamentoComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  // ── Área Admin / Funcionário ──────────────────────────────────────────────
  {
    path: 'admin',
    loadComponent: () =>
      import('./layouts/admin-layout/admin-layout.component').then(m => m.AdminLayoutComponent),
    canActivate: [authGuard, roleGuard],
    data: { roles: ['Admin', 'Funcionario'] },
    children: [
      {
        path: 'dashboard',
        loadComponent: () =>
          import('./features/admin/dashboard/dashboard.component').then(m => m.AdminDashboardComponent)
      },
      // Clientes (tutor + pets agrupados)
      {
        path: 'clientes',
        loadComponent: () =>
          import('./features/admin/clientes/lista-clientes/lista-clientes.component').then(m => m.ListaClientesComponent)
      },
      {
        path: 'clientes/novo',
        loadComponent: () =>
          import('./features/admin/clientes/form-cliente/form-cliente.component').then(m => m.FormClienteComponent)
      },
      // Módulo 02
      {
        path: 'tutores',
        loadComponent: () =>
          import('./features/admin/tutores/lista-tutores/lista-tutores.component').then(m => m.ListaTutoresComponent)
      },
      {
        path: 'tutores/novo',
        loadComponent: () =>
          import('./features/admin/tutores/form-tutor/form-tutor.component').then(m => m.FormTutorComponent)
      },
      {
        path: 'tutores/:tutorId/pets/novo',
        loadComponent: () =>
          import('./features/admin/tutores/form-pet/form-pet.component').then(m => m.AdminFormPetComponent)
      },
      {
        path: 'tutores/:tutorId/pets/:petId',
        loadComponent: () =>
          import('./features/admin/tutores/historico-pet/historico-pet.component').then(m => m.HistoricoPetComponent)
      },
      {
        path: 'tutores/:id',
        loadComponent: () =>
          import('./features/admin/tutores/detalhe-tutor/detalhe-tutor.component').then(m => m.DetalheTutorComponent)
      },
      // Módulo 09
      {
        path: 'funcionarios',
        loadComponent: () =>
          import('./features/admin/funcionarios/lista-funcionarios/lista-funcionarios.component')
            .then(m => m.ListaFuncionariosComponent)
      },
      {
        path: 'funcionarios/novo',
        loadComponent: () =>
          import('./features/admin/funcionarios/form-funcionario/form-funcionario.component')
            .then(m => m.FormFuncionarioComponent)
      },
      {
        path: 'funcionarios/:id/editar',
        loadComponent: () =>
          import('./features/admin/funcionarios/form-funcionario/form-funcionario.component')
            .then(m => m.FormFuncionarioComponent)
      },
      // Módulo 03
      {
        path: 'agenda',
        loadComponent: () =>
          import('./features/admin/agenda/lista-agendamentos/lista-agendamentos.component')
            .then(m => m.ListaAgendamentosComponent)
      },
      {
        path: 'agenda/novo',
        loadComponent: () =>
          import('./features/admin/agenda/novo-agendamento/novo-agendamento-admin.component')
            .then(m => m.NovoAgendamentoAdminComponent)
      },
      {
        path: 'agenda/recorrentes',
        loadComponent: () =>
          import('./features/admin/agenda/recorrentes/lista-recorrentes.component')
            .then(m => m.ListaRecorrentesComponent)
      },
      {
        path: 'agenda/recorrentes/novo',
        loadComponent: () =>
          import('./features/admin/agenda/recorrentes/form-recorrente.component')
            .then(m => m.FormRecorrenteComponent)
      },
      {
        path: 'agenda/configuracao',
        loadComponent: () =>
          import('./features/admin/agenda/agenda-config/agenda-config.component')
            .then(m => m.AgendaConfigComponent)
      },
      {
        path: 'agenda/bloqueios',
        loadComponent: () =>
          import('./features/admin/agenda/bloqueios/bloqueios.component')
            .then(m => m.BloqueiosComponent)
      },
      // Módulo 04
      {
        path: 'servicos',
        loadComponent: () =>
          import('./features/admin/servicos/lista-servicos/lista-servicos.component')
            .then(m => m.ListaServicosComponent)
      },
      {
        path: 'servicos/novo',
        loadComponent: () =>
          import('./features/admin/servicos/form-servico/form-servico.component')
            .then(m => m.FormServicoComponent)
      },
      {
        path: 'servicos/:id/editar',
        loadComponent: () =>
          import('./features/admin/servicos/form-servico/form-servico.component')
            .then(m => m.FormServicoComponent)
      },
      // Módulo 08
      {
        path: 'relatorios',
        loadComponent: () =>
          import('./features/admin/relatorios/relatorios.component')
            .then(m => m.RelatoriosComponent)
      },
      // Módulo 07
      {
        path: 'blog',
        loadComponent: () =>
          import('./features/admin/blog/lista-posts/lista-posts.component')
            .then(m => m.ListaPostsComponent)
      },
      {
        path: 'blog/novo',
        loadComponent: () =>
          import('./features/admin/blog/form-post/form-post.component')
            .then(m => m.FormPostComponent)
      },
      {
        path: 'blog/:id/editar',
        loadComponent: () =>
          import('./features/admin/blog/form-post/form-post.component')
            .then(m => m.FormPostComponent)
      },
      // Módulo 06
      {
        path: 'financeiro/dashboard',
        loadComponent: () =>
          import('./features/admin/financeiro/dashboard/dashboard-financeiro.component')
            .then(m => m.DashboardFinanceiroComponent)
      },
      {
        path: 'financeiro',
        loadComponent: () =>
          import('./features/admin/financeiro/lista-lancamentos/lista-lancamentos.component')
            .then(m => m.ListaLancamentosComponent)
      },
      {
        path: 'financeiro/novo',
        loadComponent: () =>
          import('./features/admin/financeiro/form-lancamento/form-lancamento.component')
            .then(m => m.FormLancamentoComponent)
      },
      {
        path: 'financeiro/:id/editar',
        loadComponent: () =>
          import('./features/admin/financeiro/form-lancamento/form-lancamento.component')
            .then(m => m.FormLancamentoComponent)
      },
      {
        path: 'financeiro/categorias',
        loadComponent: () =>
          import('./features/admin/financeiro/lista-categorias/lista-categorias.component')
            .then(m => m.ListaCategoriasComponent)
      },
      // Módulo 05
      {
        path: 'notificacoes/configuracao',
        loadComponent: () =>
          import('./features/admin/notificacoes/config-whatsapp/config-whatsapp.component')
            .then(m => m.ConfigWhatsappComponent)
      },
      {
        path: 'notificacoes/templates',
        loadComponent: () =>
          import('./features/admin/notificacoes/templates/templates-notificacao.component')
            .then(m => m.TemplatesNotificacaoComponent)
      },
      {
        path: 'notificacoes/logs',
        loadComponent: () =>
          import('./features/admin/notificacoes/logs/logs-notificacao.component')
            .then(m => m.LogsNotificacaoComponent)
      },
      { path: '', redirectTo: 'dashboard', pathMatch: 'full' }
    ]
  },

  { path: '**', redirectTo: 'autenticacao/login' }
];
