# M09 — Funcionários — Runbook

## Visão geral

Gestão de usuários internos (role `Funcionario`). Somente **Admin** pode criar, editar, ativar/desativar e resetar senha. O funcionário existe como `ApplicationUser` (Identity) + perfil `Funcionario` (tabela própria) — mesmo padrão do `Tutor`.

---

## Entidade criada

| Campo | Tipo | Descrição |
|---|---|---|
| `FuncionarioId` | Guid | PK |
| `UsuarioId` | varchar(36) | FK → AspNetUsers.Id (unique) |
| `Cargo` | varchar(100)? | Ex: "Tosador", "Veterinário" |
| `Especialidades` | varchar(500)? | CSV de serviços. Ex: "Banho,Tosa" |
| `Ativo` | bool | Controle lógico (complementa lockout do Identity) |

---

## Endpoints API — `/api/funcionarios` (Admin only)

| Método | Rota | Descrição |
|---|---|---|
| GET | `/api/funcionarios` | Lista todos |
| GET | `/api/funcionarios/{id}` | Detalhe |
| POST | `/api/funcionarios` | Cria usuário + role + perfil |
| PUT | `/api/funcionarios/{id}` | Atualiza nome, cargo, especialidades |
| PUT | `/api/funcionarios/{id}/ativar` | Remove lockout Identity |
| PUT | `/api/funcionarios/{id}/desativar` | Aplica `LockoutEnd = DateTimeOffset.MaxValue` |
| PUT | `/api/funcionarios/{id}/resetar-senha` | Admin redefine senha sem token de e-mail |

---

## Fluxo de criação

```
POST /api/funcionarios
  → UserManager.CreateAsync(user, senha)
  → UserManager.AddToRoleAsync(user, "Funcionario")
  → db.Funcionarios.Add(perfil)
  → SaveChangesAsync()
```

**Validações:**
- E-mail único (via UserManager)
- Senha segue política ASP.NET Identity (mín. 8 chars, maiúscula, número, especial)

## Fluxo de desativação

```
PUT /api/funcionarios/{id}/desativar
  → Funcionario.Ativo = false
  → UserManager.SetLockoutEnabledAsync(true)
  → UserManager.SetLockoutEndDateAsync(DateTimeOffset.MaxValue)
```

O usuário não consegue logar até ser reativado. Tokens existentes são inválidos na próxima verificação (o middleware de Identity rejeita usuários com lockout ativo).

---

## Frontend Angular

| Rota | Componente | Descrição |
|---|---|---|
| `/admin/funcionarios` | `ListaFuncionariosComponent` | Tabela + ativar/desativar + reset senha (dialog) |
| `/admin/funcionarios/novo` | `FormFuncionarioComponent` | Criar (com campo e-mail + senha) |
| `/admin/funcionarios/:id/editar` | `FormFuncionarioComponent` | Editar (sem campos de credencial) |

---

## Migração

```bash
mysql -h 127.0.0.1 -P 3306 -u svpet -p'svpet@123' svpet < docs/migrations/M09_Funcionarios.sql
```

---

## Adicionar ao menu admin

```html
<a routerLink="/admin/funcionarios">Funcionários</a>
```
