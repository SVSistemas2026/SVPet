-- ============================================================
-- M06 — Financeiro
-- Aplique após M05 estar aplicado
-- ============================================================

-- ── CategoriaFinanceira ──────────────────────────────────────
CREATE TABLE categorias_financeiras (
    categoria_id  CHAR(36)     NOT NULL,
    nome          VARCHAR(150) NOT NULL,
    tipo          INT          NOT NULL COMMENT '1=Receita, 2=Despesa',
    ativo         TINYINT(1)   NOT NULL DEFAULT 1,
    is_deleted    TINYINT(1)   NOT NULL DEFAULT 0,
    created_at    DATETIME     NOT NULL,
    created_by    VARCHAR(36)  NULL,
    updated_at    DATETIME     NULL,
    updated_by    VARCHAR(36)  NULL,
    deleted_at    DATETIME     NULL,
    deleted_by    VARCHAR(36)  NULL,
    PRIMARY KEY (categoria_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE INDEX IX_CategoriasFinanceiras_Tipo      ON categorias_financeiras (tipo);
CREATE INDEX IX_CategoriasFinanceiras_IsDeleted ON categorias_financeiras (is_deleted);

-- ── LancamentoFinanceiro ─────────────────────────────────────
CREATE TABLE lancamentos_financeiros (
    lancamento_id    CHAR(36)       NOT NULL,
    tipo             INT            NOT NULL COMMENT '1=Receita, 2=Despesa',
    descricao        VARCHAR(500)   NOT NULL,
    valor            DECIMAL(10,2)  NOT NULL,
    data_lancamento  DATE           NOT NULL,
    categoria_id     CHAR(36)       NOT NULL,
    agendamento_id   CHAR(36)       NULL,
    observacoes      VARCHAR(1000)  NULL,
    is_deleted       TINYINT(1)     NOT NULL DEFAULT 0,
    created_at       DATETIME       NOT NULL,
    created_by       VARCHAR(36)    NULL,
    updated_at       DATETIME       NULL,
    updated_by       VARCHAR(36)    NULL,
    deleted_at       DATETIME       NULL,
    deleted_by       VARCHAR(36)    NULL,
    PRIMARY KEY (lancamento_id),
    CONSTRAINT FK_Lancamentos_Categoria
        FOREIGN KEY (categoria_id)
        REFERENCES categorias_financeiras (categoria_id)
        ON DELETE RESTRICT,
    CONSTRAINT FK_Lancamentos_Agendamento
        FOREIGN KEY (agendamento_id)
        REFERENCES Agendamentos (AgendamentoId)
        ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE INDEX IX_Lancamentos_DataLancamento ON lancamentos_financeiros (data_lancamento);
CREATE INDEX IX_Lancamentos_Tipo           ON lancamentos_financeiros (tipo);
CREATE INDEX IX_Lancamentos_AgendamentoId  ON lancamentos_financeiros (agendamento_id);
CREATE INDEX IX_Lancamentos_IsDeleted      ON lancamentos_financeiros (is_deleted);
