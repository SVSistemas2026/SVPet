-- ============================================================
-- M07 — Blog / Posts
-- Aplique após M06 estar aplicado
-- ============================================================

CREATE TABLE Posts (
    PostId       CHAR(36)      NOT NULL,
    Titulo       VARCHAR(200)  NOT NULL,
    Slug         VARCHAR(220)  NOT NULL,
    Resumo       VARCHAR(500)  NOT NULL,
    Conteudo     LONGTEXT      NOT NULL,
    FotoUrl      VARCHAR(500)  NULL,
    Tags         VARCHAR(500)  NULL,
    Publicado    TINYINT(1)    NOT NULL DEFAULT 0,
    PublicadoEm  DATETIME      NULL,
    AutorId      VARCHAR(36)   NOT NULL,
    AutorNome    VARCHAR(150)  NOT NULL,
    IsDeleted    TINYINT(1)    NOT NULL DEFAULT 0,
    CreatedAt    DATETIME      NOT NULL,
    CreatedBy    VARCHAR(36)   NULL,
    UpdatedAt    DATETIME      NULL,
    UpdatedBy    VARCHAR(36)   NULL,
    DeletedAt    DATETIME      NULL,
    DeletedBy    VARCHAR(36)   NULL,
    PRIMARY KEY (PostId)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX UK_Posts_Slug      ON Posts (Slug);
CREATE INDEX IX_Posts_Publicado        ON Posts (Publicado);
CREATE INDEX IX_Posts_IsDeleted        ON Posts (IsDeleted);
