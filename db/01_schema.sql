CREATE TABLE estrutura_curricular (
    id_estrutura             BIGINT ,
    codigo                   VARCHAR(10),
    nome_matriz              TEXT NOT NULL,
    ano_entrada_vigor        INT,
    semestre_conclusao_ideal INT,
    ch_total_minima          INT NOT NULL CHECK (ch_total_minima > 0),
    ch_optativas_minima      INT NOT NULL CHECK (ch_optativas_minima >= 0),
    id_curso                 BIGINT,
    nome_curso               VARCHAR(255),
    PRIMARY KEY (id_estrutura)
);

CREATE TABLE aluno (
    matricula    CHAR(11) PRIMARY KEY CHECK (matricula ~ '^[0-9]{11}$'),
    nome         VARCHAR(120) NOT NULL CHECK (length(nome) >= 3),
    email        VARCHAR(120) NOT NULL UNIQUE,
    id_estrutura BIGINT NOT NULL,
    FOREIGN KEY (id_estrutura) REFERENCES estrutura_curricular(id_estrutura)
);

CREATE TABLE componente (
    id_componente BIGINT PRIMARY KEY,
    codigo        VARCHAR(10) NOT NULL,
    nome          VARCHAR(120) NOT NULL CHECK (length(nome) >= 3),
    ch_total      INT NOT NULL CHECK (ch_total > 0),
    modalidade    VARCHAR(10) NOT NULL CHECK (modalidade IN ('PRESENCIAL','EAD')),
    ativo         BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE concluiu(
    matricula           CHAR(11) REFERENCES aluno(matricula) ,
    id_componente       BIGINT REFERENCES componente(id_componente),
    semestre_conclusao  CHAR(6) NOT NULL CHECK (semestre_conclusao ~ '^[0-9]{4}\.[12]$'),
    PRIMARY KEY (matricula, id_componente)
);

CREATE TABLE pre_requisito(
    id_componente       BIGINT REFERENCES componente(id_componente),
    id_exigido          BIGINT  REFERENCES componente(id_componente),
    grupo_alternativa   INT NOT NULL CHECK (grupo_alternativa > 0) ,
    PRIMARY KEY (id_componente, id_exigido, grupo_alternativa),
    CHECK (id_componente <> id_exigido)
);

CREATE TABLE equivalencia(
   id_componente       BIGINT REFERENCES componente(id_componente),
    id_equivalente     BIGINT  REFERENCES componente(id_componente),
    grupo_alternativa   INT NOT NULL CHECK (grupo_alternativa > 0) ,
    PRIMARY KEY (id_componente, id_equivalente, grupo_alternativa),
    CHECK (id_componente <> id_equivalente)
);

CREATE TABLE estrutura_componente (
    id_estrutura       BIGINT REFERENCES estrutura_curricular(id_estrutura),
    id_componente      BIGINT REFERENCES componente(id_componente),
    semestre_oferta    INT NOT NULL CHECK (semestre_oferta >= 0),
    tipo_vinculo       VARCHAR(11) NOT NULL CHECK (tipo_vinculo IN ('OBRIGATORIO','OPTATIVO')),
    PRIMARY KEY (id_estrutura, id_componente)
);

CREATE TABLE acompanha (
    matricula           CHAR(11) REFERENCES aluno(matricula),
    id_estrutura        BIGINT REFERENCES estrutura_curricular(id_estrutura),
    data_inicio         DATE NOT NULL DEFAULT CURRENT_DATE,
    data_fim            DATE CHECK (data_fim IS NULL OR data_fim >= data_inicio),
    PRIMARY KEY (matricula, id_estrutura, data_inicio)
);

-- Índices (além dos criados pelas chaves primárias)
CREATE INDEX idx_componente_codigo        ON componente (codigo);            -- importação do histórico e carga: código -> id
CREATE INDEX idx_equivalencia_equivalente ON equivalencia (id_equivalente);  -- F03 a F06
CREATE INDEX idx_estrutura_curso          ON estrutura_curricular (id_curso); -- F01
CREATE UNIQUE INDEX uq_acompanha_ativa    ON acompanha (matricula) WHERE data_fim IS NULL; -- R10: uma estrutura ativa
