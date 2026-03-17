-- ============================================================
-- M09 — Funcionários
-- Aplique após M07 estar aplicado (sem dependência de M08)
-- ============================================================

CREATE TABLE Funcionarios (
    FuncionarioId   CHAR(36)     NOT NULL,
    UsuarioId       VARCHAR(36)  NOT NULL,
    Cargo           VARCHAR(100) NULL,
    Especialidades  VARCHAR(500) NULL,
    Ativo           TINYINT(1)   NOT NULL DEFAULT 1,
    IsDeleted       TINYINT(1)   NOT NULL DEFAULT 0,
    CreatedAt       DATETIME     NOT NULL,
    CreatedBy       VARCHAR(36)  NULL,
    UpdatedAt       DATETIME     NULL,
    UpdatedBy       VARCHAR(36)  NULL,
    DeletedAt       DATETIME     NULL,
    DeletedBy       VARCHAR(36)  NULL,
    PRIMARY KEY (FuncionarioId),
    CONSTRAINT FK_Funcionarios_Usuario
        FOREIGN KEY (UsuarioId)
        REFERENCES AspNetUsers (Id)
        ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

CREATE UNIQUE INDEX UK_Funcionarios_UsuarioId ON Funcionarios (UsuarioId);
CREATE INDEX IX_Funcionarios_IsDeleted        ON Funcionarios (IsDeleted);
