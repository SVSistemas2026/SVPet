# M07 — Blog / Conteúdo — Runbook

## Visão geral

Módulo de blog para publicação de dicas e conteúdo para tutores. Posts têm **slug único** gerado automaticamente a partir do título (com desambiguação automática). Conteúdo aceita HTML. Tutores visualizam apenas posts publicados; admins veem todos (rascunhos + publicados).

---

## Entidade criada

| Campo | Tipo | Descrição |
|---|---|---|
| `PostId` | Guid | PK |
| `Titulo` | varchar(200) | Título do post |
| `Slug` | varchar(220) | URL-friendly, único, auto-gerado |
| `Resumo` | varchar(500) | Exibido na listagem |
| `Conteudo` | longtext | HTML completo |
| `FotoUrl` | varchar(500) | Foto de destaque (opcional) |
| `Tags` | varchar(500) | Comma-separated, normalizado em minúsculas |
| `Publicado` | bool | Visibilidade pública |
| `PublicadoEm` | DateTime? | Preenchido na primeira publicação |
| `AutorId` / `AutorNome` | string | Snapshot do usuário na criação |

---

## Endpoints API — `/api/posts`

| Método | Rota | Auth | Descrição |
|---|---|---|---|
| GET | `/api/posts` | Anônimo | Lista publicados (`?busca=&tag=`) |
| GET | `/api/posts?admin=true` | Admin (autenticado) | Lista todos incluindo rascunhos |
| GET | `/api/posts/slug/{slug}` | Anônimo | Detalhe por slug (apenas publicados para anônimos) |
| GET | `/api/posts/{id}` | Admin, Funcionario | Detalhe por ID (admin) |
| POST | `/api/posts` | Admin | Cria post |
| PUT | `/api/posts/{id}` | Admin | Atualiza post |
| PUT | `/api/posts/{id}/publicar` | Admin | Publica (define `PublicadoEm` se primeira vez) |
| PUT | `/api/posts/{id}/despublicar` | Admin | Remove da listagem pública |
| DELETE | `/api/posts/{id}` | Admin | Soft delete |

---

## Slug — regras

- Gerado automaticamente de `Titulo` → minúsculas, sem acentos, espaços viram `-`, caracteres especiais removidos
- Se slug já existe, sufixo numérico é adicionado: `cuidados-com-pets-2`
- Ao **editar**, o slug é recalculado com base no novo título (garante unicidade excluindo o próprio post)

---

## Frontend Angular

| Rota | Área | Componente |
|---|---|---|
| `/tutor/blog` | Tutor | `ListaBlogComponent` — cards com foto, resumo, tags clicáveis |
| `/tutor/blog/:slug` | Tutor | `DetalhePostComponent` — renderiza HTML via `[innerHTML]` com `DomSanitizer` |
| `/admin/blog` | Admin | `ListaPostsComponent` — tabela com publicar/despublicar inline |
| `/admin/blog/novo` | Admin | `FormPostComponent` — textarea para HTML + campos metadata |
| `/admin/blog/:id/editar` | Admin | `FormPostComponent` (modo edição) |

---

## Migração

Execute o script `docs/migrations/M07_Blog.sql`:

```bash
mysql -h 127.0.0.1 -P 3306 -u svpet -p'svpet@123' svpet < docs/migrations/M07_Blog.sql
```

---

## Itens a adicionar ao menu

**Menu tutor** (`tutor-layout.component.ts`):
```html
<a routerLink="/tutor/blog">Blog & Dicas</a>
```

**Menu admin** (`admin-layout.component.ts`):
```html
<a routerLink="/admin/blog">Blog</a>
```

---

## Segurança — XSS

O conteúdo HTML dos posts é renderizado com `DomSanitizer.bypassSecurityTrustHtml()`. Isso é seguro pois **só admins autenticados podem criar posts**. Tutores não têm permissão de escrita.
