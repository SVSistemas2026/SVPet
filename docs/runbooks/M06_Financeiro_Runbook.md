# M06 — Financeiro — Runbook

## Visão geral

Módulo de controle financeiro do SvPet. Suporta lançamentos de receita/despesa, categorias configuráveis e dashboard mensal. Receitas são geradas **automaticamente** ao concluir um agendamento com `PrecoFixado`.

---

## Entidades criadas

| Entidade | Tabela EF | Descrição |
|---|---|---|
| `CategoriaFinanceira` | `CategoriasFinanceiras` | Categorias de receita/despesa (soft delete) |
| `LancamentoFinanceiro` | `LancamentosFinanceiros` | Lançamento financeiro manual ou automático |

### Enums

- `TipoLancamento`: `Receita = 1`, `Despesa = 2`

---

## Endpoints API

### Categorias — `/api/financeiro/categorias`

| Método | Rota | Role | Descrição |
|---|---|---|---|
| GET | `/api/financeiro/categorias` | Admin, Funcionario | Lista categorias (`?apenasAtivas=true`) |
| POST | `/api/financeiro/categorias` | Admin | Cria categoria |
| PUT | `/api/financeiro/categorias/{id}` | Admin | Atualiza |
| DELETE | `/api/financeiro/categorias/{id}` | Admin | Soft delete (bloqueado se há lançamentos) |

### Lançamentos — `/api/financeiro/lancamentos`

| Método | Rota | Role | Descrição |
|---|---|---|---|
| GET | `/api/financeiro/lancamentos/resumo` | Admin, Func | Dashboard do mês (`?mes=&ano=`) |
| GET | `/api/financeiro/lancamentos` | Admin, Func | Lista com filtros (mes, ano, tipo, categoriaId) |
| GET | `/api/financeiro/lancamentos/{id}` | Admin, Func | Detalhe |
| POST | `/api/financeiro/lancamentos` | Admin, Func | Cria manual |
| PUT | `/api/financeiro/lancamentos/{id}` | Admin, Func | Atualiza (bloqueado se gerado por agendamento) |
| DELETE | `/api/financeiro/lancamentos/{id}` | Admin | Soft delete (bloqueado se gerado por agendamento) |

---

## Fluxo automático (receita por agendamento)

```
Tutor agenda → Admin/Func conclui [PUT /api/agendamentos/{id}/concluir]
    → AgendaService.AlterarStatusAsync(Concluido)
    → FinanceiroService.RegistrarReceitaAgendamentoAsync()     ← NOVO
        - Idempotente: ignora se já existe lançamento para o agendamento
        - Usa PrecoFixado do agendamento como valor
        - Busca primeira CategoriaFinanceira ativa do tipo Receita
        - Cria LancamentoFinanceiro com AgendamentoId preenchido
    → BackgroundJob: NotificacaoService.EnviarAsync(Concluido)
```

Lançamentos automáticos (`AgendamentoId != null`) **não podem** ser editados nem removidos manualmente — a API retorna 403.

---

## Seed de categorias padrão

O `DatabaseSeeder` cria as seguintes categorias na primeira inicialização:

**Receita:**
- Serviços *(usada pelo fluxo automático — primeiro registro ativo de Receita)*
- Produtos
- Outros (Receita)

**Despesa:**
- Fornecedores
- Folha de Pagamento
- Aluguel / Contas
- Outros (Despesa)

---

## Frontend Angular

| Rota | Componente | Descrição |
|---|---|---|
| `/admin/financeiro/dashboard` | `DashboardFinanceiroComponent` | KPIs + breakdown por categoria |
| `/admin/financeiro` | `ListaLancamentosComponent` | Lista com filtros mês/tipo/categoria |
| `/admin/financeiro/novo` | `FormLancamentoComponent` | Criar lançamento |
| `/admin/financeiro/:id/editar` | `FormLancamentoComponent` | Editar lançamento |
| `/admin/financeiro/categorias` | `ListaCategoriasComponent` | CRUD de categorias (dialog inline) |

---

## Migrações

Execute o script `docs/migrations/M06_Financeiro.sql` contra o banco `svpet` após as migrações M01–M05.

```bash
mysql -h 127.0.0.1 -P 3306 -u svpet -p'svpet@123' svpet < docs/migrations/M06_Financeiro.sql
```

---

## Itens a adicionar ao menu admin

No `admin-layout.component.ts`, adicionar links:

```html
<!-- Financeiro -->
<a routerLink="/admin/financeiro/dashboard">Dashboard Financeiro</a>
<a routerLink="/admin/financeiro">Lançamentos</a>
<a routerLink="/admin/financeiro/categorias">Categorias</a>
```
