# M08 — Relatórios — Runbook

## Visão geral

Exportação de dados em **CSV** (UTF-8 com BOM, separador `;`) compatível com Excel e Google Sheets. Sem dependências de terceiros — geração via `StringBuilder`.

---

## Endpoints API — `/api/relatorios`

| Endpoint | Parâmetros | Descrição |
|---|---|---|
| GET `/api/relatorios/agendamentos` | `dataInicio`, `dataFim` (DateOnly), `status?`, `tutorId?` | Agendamentos no período |
| GET `/api/relatorios/financeiro` | `mes`, `ano`, `tipo?` (1=Receita, 2=Despesa) | Lançamentos do mês + resumo |
| GET `/api/relatorios/pets/{petId}/atendimentos` | — | Histórico de atendimentos concluídos do pet |

Todos retornam `Content-Type: text/csv; charset=utf-8` e header `Content-Disposition` com nome do arquivo.

**Auth:** Admin ou Funcionario.

---

## Conteúdo dos relatórios

### Agendamentos CSV
```
Data/Hora;Tutor;Telefone;Pet;Espécie;Serviço;Duração (min);Valor (R$);Status
...linhas...

Total de agendamentos;N
Concluídos;N
Cancelados;N
Receita total (concluídos);R$
```

### Financeiro CSV
```
Relatório Financeiro — MM/YYYY

Data;Descrição;Categoria;Tipo;Valor (R$);Auto (Agendamento)
...linhas...

Total Receitas;R$
Total Despesas;R$
Saldo;R$
```

### Histórico Pet CSV
```
Histórico de Atendimentos — {PetNome} ({Espécie})

Data;Serviço;Duração (min);Peso (kg);Observações do Atendimento;Recomendações
```

---

## Frontend Angular

**Rota:** `/admin/relatorios`

**Componente:** `RelatoriosComponent` — interface com 3 abas (TabView):
1. **Agendamentos** — seletor de período + status opcional
2. **Financeiro** — seletor mês/ano + tipo opcional
3. **Histórico de Pet** — campo para colar UUID do pet

O download é feito via `Blob` + `URL.createObjectURL` (dispara download direto no navegador).

---

## Migração

Nenhuma tabela nova. O módulo usa apenas as tabelas existentes.

---

## Adicionar ao menu admin

```html
<a routerLink="/admin/relatorios">Relatórios</a>
```
