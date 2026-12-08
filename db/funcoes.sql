-- =========================================================
-- Funções do banco (F01–F11, F13, F14)
-- Cada função recebe os dados por parâmetro: nada fixo.
-- Rodar este arquivo inteiro uma vez cria/atualiza todas.
-- F12 (carga dos CSV) fica no apps/api/prisma/seed.ts.
-- =========================================================


-- ---------------------------------------------------------
-- Auxiliar: componentes que o aluno CUMPRIU (R8)
-- concluiu direto OU concluiu um grupo de equivalência inteiro
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION fn_cumpridos(p_matricula CHAR(11))
RETURNS TABLE (id_componente BIGINT)
LANGUAGE sql STABLE AS $$
    WITH concl AS (
        SELECT c.id_componente FROM concluiu c
        WHERE c.matricula = p_matricula
    )
    SELECT concl.id_componente FROM concl
    UNION
    SELECT eq.id_componente
    FROM equivalencia eq
    GROUP BY eq.id_componente, eq.grupo_alternativa
    HAVING bool_and(eq.id_equivalente IN (SELECT concl.id_componente FROM concl));
$$;


-- ---------------------------------------------------------
-- F01 listar_estruturas
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f01_listar_estruturas()
RETURNS TABLE (id_estrutura BIGINT, codigo TEXT, nome_matriz TEXT, ano_entrada_vigor INT)
LANGUAGE sql STABLE AS $$
    SELECT e.id_estrutura, e.codigo::TEXT, e.nome_matriz::TEXT, e.ano_entrada_vigor
    FROM estrutura_curricular e
    ORDER BY e.ano_entrada_vigor DESC NULLS LAST;
$$;


-- ---------------------------------------------------------
-- F02 listar_grade_estrutura
-- p_tipo: 'OBRIGATORIO', 'OPTATIVO' ou 'TODOS'
-- ---------------------------------------------------------
-- id_componente no retorno (o front usa para registrar conclusão);
-- mudou o retorno, então a versão antiga precisa ser apagada antes
DROP FUNCTION IF EXISTS f02_listar_grade_estrutura(BIGINT, TEXT);
CREATE OR REPLACE FUNCTION f02_listar_grade_estrutura(p_id_estrutura BIGINT, p_tipo TEXT DEFAULT 'TODOS')
RETURNS TABLE (id_componente BIGINT, codigo TEXT, nome TEXT, ch_total INT, tipo TEXT, modalidade TEXT,
               semestre_oferta INT, pre_requisitos TEXT, equivalentes TEXT)
LANGUAGE sql STABLE AS $$
    WITH pre_grupo AS (
        SELECT p.id_componente, p.grupo_alternativa,
               string_agg(e.codigo, ' E ' ORDER BY e.codigo) AS grupo
        FROM pre_requisito p
        JOIN componente e ON e.id_componente = p.id_exigido
        GROUP BY p.id_componente, p.grupo_alternativa
    ),
    pre_txt AS (
        SELECT id_componente,
               string_agg('(' || grupo || ')', ' OU ' ORDER BY grupo_alternativa) AS txt
        FROM pre_grupo GROUP BY id_componente
    ),
    eq_grupo AS (
        SELECT q.id_componente, q.grupo_alternativa,
               string_agg(e.codigo, ' E ' ORDER BY e.codigo) AS grupo
        FROM equivalencia q
        JOIN componente e ON e.id_componente = q.id_equivalente
        GROUP BY q.id_componente, q.grupo_alternativa
    ),
    eq_txt AS (
        SELECT id_componente,
               string_agg('(' || grupo || ')', ' OU ' ORDER BY grupo_alternativa) AS txt
        FROM eq_grupo GROUP BY id_componente
    )
    SELECT c.id_componente, c.codigo::TEXT, c.nome::TEXT, c.ch_total, ec.tipo_vinculo::TEXT,
           c.modalidade::TEXT, ec.semestre_oferta,
           pt.txt, et.txt
    FROM estrutura_componente ec
    JOIN componente c    ON c.id_componente  = ec.id_componente
    LEFT JOIN pre_txt pt ON pt.id_componente = ec.id_componente
    LEFT JOIN eq_txt  et ON et.id_componente = ec.id_componente
    WHERE ec.id_estrutura = p_id_estrutura
      AND c.ativo
      AND (p_tipo = 'TODOS' OR ec.tipo_vinculo = p_tipo)
    ORDER BY ec.tipo_vinculo, ec.semestre_oferta, c.codigo;
$$;


-- ---------------------------------------------------------
-- F03 progresso_estrutura
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f03_progresso_estrutura(p_matricula CHAR(11), p_id_estrutura BIGINT)
RETURNS TABLE (ch_obrigatoria BIGINT, horas_cumpridas BIGINT,
               horas_restantes BIGINT, percentual NUMERIC)
LANGUAGE sql STABLE AS $$
    WITH base AS (
        SELECT COALESCE(SUM(c.ch_total), 0) AS total,
               COALESCE(SUM(c.ch_total) FILTER (
                   WHERE ec.id_componente IN (SELECT id_componente FROM fn_cumpridos(p_matricula))
               ), 0) AS feitas
        FROM estrutura_componente ec
        JOIN componente c ON c.id_componente = ec.id_componente
        WHERE ec.id_estrutura = p_id_estrutura
          AND ec.tipo_vinculo = 'OBRIGATORIO'
    )
    SELECT total, feitas, total - feitas,
           CASE WHEN total = 0 THEN 0 ELSE ROUND(feitas * 100.0 / total, 1) END
    FROM base;
$$;


-- ---------------------------------------------------------
-- F04 componentes_liberados
-- ---------------------------------------------------------
DROP FUNCTION IF EXISTS f04_componentes_liberados(CHAR, BIGINT);
CREATE OR REPLACE FUNCTION f04_componentes_liberados(p_matricula CHAR(11), p_id_estrutura BIGINT)
RETURNS TABLE (id_componente BIGINT, codigo TEXT, nome TEXT, ch_total INT, tipo TEXT, modalidade TEXT, semestre_oferta INT)
LANGUAGE sql STABLE AS $$
    WITH cumprido AS (SELECT id_componente FROM fn_cumpridos(p_matricula))
    SELECT c.id_componente, c.codigo::TEXT, c.nome::TEXT, c.ch_total, ec.tipo_vinculo::TEXT,
           c.modalidade::TEXT, ec.semestre_oferta
    FROM estrutura_componente ec
    JOIN componente c ON c.id_componente = ec.id_componente
    WHERE ec.id_estrutura = p_id_estrutura
      AND c.ativo
      AND ec.id_componente NOT IN (SELECT id_componente FROM cumprido)
      AND (
            NOT EXISTS (SELECT 1 FROM pre_requisito p
                        WHERE p.id_componente = ec.id_componente)
         OR EXISTS (SELECT 1 FROM pre_requisito p
                    WHERE p.id_componente = ec.id_componente
                    GROUP BY p.grupo_alternativa
                    HAVING bool_and(p.id_exigido IN (SELECT id_componente FROM cumprido)))
          )
    ORDER BY ec.tipo_vinculo, ec.semestre_oferta, c.codigo;
$$;


-- ---------------------------------------------------------
-- F05 equivalencias_aproveitadas
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f05_equivalencias_aproveitadas(p_matricula CHAR(11), p_id_estrutura BIGINT)
RETURNS TABLE (componente_estrutura TEXT, nome_estrutura TEXT, tipo TEXT,
               concluido_codigo TEXT, concluido_nome TEXT, modalidade TEXT,
               semestre_conclusao TEXT)
LANGUAGE sql STABLE AS $$
    WITH concl AS (
        SELECT cc.id_componente, cc.semestre_conclusao FROM concluiu cc
        WHERE cc.matricula = p_matricula
    ),
    grupos_ok AS (
        SELECT eq.id_componente, eq.grupo_alternativa
        FROM equivalencia eq
        GROUP BY eq.id_componente, eq.grupo_alternativa
        HAVING bool_and(eq.id_equivalente IN (SELECT id_componente FROM concl))
    )
    SELECT alvo.codigo::TEXT, alvo.nome::TEXT, ec.tipo_vinculo::TEXT,
           fez.codigo::TEXT, fez.nome::TEXT, fez.modalidade::TEXT,
           cc.semestre_conclusao::TEXT
    FROM estrutura_componente ec
    JOIN componente   alvo ON alvo.id_componente = ec.id_componente
    JOIN grupos_ok    g    ON g.id_componente    = ec.id_componente
    JOIN equivalencia eq   ON eq.id_componente   = g.id_componente
                          AND eq.grupo_alternativa = g.grupo_alternativa
    JOIN componente   fez  ON fez.id_componente  = eq.id_equivalente
    JOIN concl        cc   ON cc.id_componente   = eq.id_equivalente
    WHERE ec.id_estrutura = p_id_estrutura
      AND ec.id_componente NOT IN (SELECT id_componente FROM concl)
    ORDER BY alvo.codigo, g.grupo_alternativa;
$$;


-- ---------------------------------------------------------
-- F06 comparar_estruturas
-- Compara progresso do aluno em TODAS as estruturas curriculares
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f06_comparar_estruturas(p_matricula CHAR(11))
RETURNS TABLE (id_estrutura BIGINT, codigo TEXT, nome_matriz TEXT,
               ch_obrigatoria BIGINT, horas_cumpridas BIGINT,
               percentual NUMERIC, faltantes BIGINT, acompanha BOOLEAN,
               data_inicio DATE, data_fim DATE)
LANGUAGE sql STABLE AS $$
    WITH cumprido AS (SELECT id_componente FROM fn_cumpridos(p_matricula)),
    por_estrutura AS (
        SELECT e.id_estrutura, e.codigo, e.nome_matriz,
               COALESCE(SUM(c.ch_total), 0) AS total,
               COALESCE(SUM(c.ch_total) FILTER (
                   WHERE ec.id_componente IN (SELECT id_componente FROM cumprido)), 0) AS feitas,
               COUNT(ec.id_componente) FILTER (
                   WHERE ec.id_componente NOT IN (SELECT id_componente FROM cumprido)) AS falta
        FROM estrutura_curricular e
        LEFT JOIN estrutura_componente ec ON ec.id_estrutura = e.id_estrutura AND ec.tipo_vinculo = 'OBRIGATORIO'
        LEFT JOIN componente c ON c.id_componente = ec.id_componente
        GROUP BY e.id_estrutura, e.codigo, e.nome_matriz
    )
    SELECT pe.id_estrutura, pe.codigo::TEXT, pe.nome_matriz::TEXT,
           pe.total, pe.feitas,
           CASE WHEN pe.total = 0 THEN 0 ELSE ROUND(pe.feitas * 100.0 / pe.total, 1) END,
           pe.falta,
           EXISTS (SELECT 1 FROM acompanha a
                   WHERE a.matricula = p_matricula AND a.id_estrutura = pe.id_estrutura),
           (SELECT data_inicio FROM acompanha a
            WHERE a.matricula = p_matricula AND a.id_estrutura = pe.id_estrutura
            ORDER BY data_inicio DESC LIMIT 1) AS data_inicio,
           (SELECT data_fim FROM acompanha a
            WHERE a.matricula = p_matricula AND a.id_estrutura = pe.id_estrutura
            ORDER BY data_inicio DESC LIMIT 1) AS data_fim
    FROM por_estrutura pe
    ORDER BY pe.nome_matriz;
$$;


-- ---------------------------------------------------------
-- F07 progresso_curso (usa estrutura atual do aluno)
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f07_progresso_curso(p_matricula CHAR(11))
RETURNS TABLE (horas_concluidas BIGINT, ch_total_minima INT,
               horas_restantes BIGINT, percentual NUMERIC)
LANGUAGE sql STABLE AS $$
    WITH base AS (
        SELECT e.ch_total_minima AS minima,
               COALESCE(SUM(c.ch_total), 0) AS feitas
        FROM aluno a
        JOIN estrutura_curricular e ON e.id_estrutura  = a.id_estrutura
        LEFT JOIN concluiu cc       ON cc.matricula    = a.matricula
        LEFT JOIN componente c      ON c.id_componente = cc.id_componente
        WHERE a.matricula = p_matricula
        GROUP BY e.ch_total_minima
    )
    SELECT feitas, minima, GREATEST(minima - feitas, 0),
           ROUND(feitas * 100.0 / NULLIF(minima, 0), 1)
    FROM base;
$$;


-- ---------------------------------------------------------
-- F08 cadastrar_aluno  (R1, R3)
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f08_cadastrar_aluno(p_matricula CHAR(11), p_nome TEXT,
                                               p_email TEXT, p_id_estrutura BIGINT)
RETURNS CHAR(11)
LANGUAGE plpgsql AS $$
BEGIN
    IF p_matricula !~ '^[0-9]{11}$' THEN
        RAISE EXCEPTION 'Matrícula inválida: precisa ter 11 dígitos (R1)';
    END IF;
    IF length(trim(p_nome)) < 3 OR length(trim(p_nome)) > 120 THEN
        RAISE EXCEPTION 'Nome precisa ter de 3 a 120 caracteres';
    END IF;
    IF p_email !~ '^[^@\s]+@[^@\s]+\.[^@\s]+$' THEN
        RAISE EXCEPTION 'E-mail inválido';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM estrutura_curricular WHERE id_estrutura = p_id_estrutura) THEN
        RAISE EXCEPTION 'Estrutura % não existe (R3)', p_id_estrutura;
    END IF;

    -- a PK garante a unicidade mesmo com 2 cadastros ao mesmo tempo
    INSERT INTO aluno (matricula, nome, email, id_estrutura)
    VALUES (p_matricula, trim(p_nome), lower(trim(p_email)), p_id_estrutura);
    RETURN p_matricula;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Matrícula ou e-mail já cadastrados (R1)';
END;
$$;


-- ---------------------------------------------------------
-- F09 acompanhar_estrutura
-- p_acao: 'INICIAR', 'FINALIZAR', 'REATIVAR'
-- Registra histórico de estruturas curriculares do aluno
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f09_acompanhar_estrutura(p_matricula CHAR(11), p_id_estrutura BIGINT, p_acao TEXT)
RETURNS TABLE (codigo TEXT, nome_matriz TEXT, data_inicio DATE, data_fim DATE)
LANGUAGE plpgsql AS $$
#variable_conflict use_column
BEGIN
    IF p_acao = 'INICIAR' THEN
        -- Fecha estrutura atual se houver (data_fim = hoje)
        UPDATE acompanha
        SET data_fim = CURRENT_DATE
        WHERE matricula = p_matricula AND data_fim IS NULL;

        -- Insere nova
        INSERT INTO acompanha (matricula, id_estrutura, data_inicio)
        VALUES (p_matricula, p_id_estrutura, CURRENT_DATE)
        ON CONFLICT (matricula, id_estrutura, data_inicio) DO NOTHING;

    ELSIF p_acao = 'FINALIZAR' THEN
        UPDATE acompanha
        SET data_fim = CURRENT_DATE
        WHERE matricula = p_matricula AND id_estrutura = p_id_estrutura AND data_fim IS NULL;

    ELSIF p_acao = 'REATIVAR' THEN
        -- Reabre uma estrutura finalizada (remove data_fim)
        UPDATE acompanha
        SET data_fim = NULL
        WHERE matricula = p_matricula AND id_estrutura = p_id_estrutura;

    ELSE
        RAISE EXCEPTION 'Ação inválida: use INICIAR, FINALIZAR ou REATIVAR';
    END IF;

    RETURN QUERY
        SELECT e.codigo::TEXT, e.nome_matriz::TEXT, a.data_inicio::DATE, a.data_fim::DATE
        FROM acompanha a
        JOIN estrutura_curricular e ON e.id_estrutura = a.id_estrutura
        WHERE a.matricula = p_matricula
        ORDER BY a.data_inicio DESC;
END;
$$;


-- ---------------------------------------------------------
-- F10 registrar_conclusao  (R7, R9)
-- grava mesmo sem pré-requisito, mas devolve aviso
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f10_registrar_conclusao(p_matricula CHAR(11), p_id_componente BIGINT,
                                                   p_semestre TEXT)
RETURNS TEXT
LANGUAGE plpgsql AS $$
DECLARE
    v_atual   TEXT := to_char(current_date, 'YYYY') || '.' ||
                      CASE WHEN extract(month FROM current_date) <= 6 THEN '1' ELSE '2' END;
    v_liberado BOOLEAN;
BEGIN
    IF p_semestre !~ '^[0-9]{4}\.[12]$' THEN
        RAISE EXCEPTION 'Semestre inválido: use AAAA.P, com P = 1 ou 2 (R9)';
    END IF;
    IF p_semestre > v_atual THEN
        RAISE EXCEPTION 'Semestre % é futuro; o atual é % (R9)', p_semestre, v_atual;
    END IF;

    -- o pré-requisito estava cumprido? (antes de gravar)
    v_liberado :=
        NOT EXISTS (SELECT 1 FROM pre_requisito p WHERE p.id_componente = p_id_componente)
        OR EXISTS (SELECT 1 FROM pre_requisito p
                   WHERE p.id_componente = p_id_componente
                   GROUP BY p.grupo_alternativa
                   HAVING bool_and(p.id_exigido IN
                          (SELECT id_componente FROM fn_cumpridos(p_matricula))));

    -- a PK (matricula, id_componente) barra o registro em dobro
    INSERT INTO concluiu (matricula, id_componente, semestre_conclusao)
    VALUES (p_matricula, p_id_componente, p_semestre);

    IF v_liberado THEN
        RETURN 'Conclusão registrada';
    ELSE
        RETURN 'Conclusão registrada. Aviso: nenhum grupo de pré-requisitos estava cumprido (R7)';
    END IF;
EXCEPTION
    WHEN unique_violation THEN
        RAISE EXCEPTION 'Componente já registrado para este aluno (R9)';
    WHEN foreign_key_violation THEN
        RAISE EXCEPTION 'Aluno ou componente não existe';
END;
$$;


-- ---------------------------------------------------------
-- F11 remover_conclusao  (R9)
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f11_remover_conclusao(p_matricula CHAR(11), p_id_componente BIGINT)
RETURNS TEXT
LANGUAGE plpgsql AS $$
BEGIN
    DELETE FROM concluiu
    WHERE matricula = p_matricula AND id_componente = p_id_componente;

    IF NOT FOUND THEN
        RAISE EXCEPTION 'Registro não encontrado';
    END IF;
    RETURN 'Conclusão removida';
END;
$$;


-- ---------------------------------------------------------
-- F13 definir_grade_estrutura
-- p_codigos e p_tipos: listas na mesma ordem
-- a função inteira é atômica: se der erro, nada muda
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f13_definir_grade_estrutura(p_id_estrutura BIGINT, p_codigos TEXT[], p_tipos TEXT[])
RETURNS TABLE (codigo TEXT, nome TEXT, tipo TEXT, semestre_oferta INT)
LANGUAGE plpgsql AS $$
#variable_conflict use_column
DECLARE
    v_faltando  TEXT;
BEGIN
    IF coalesce(array_length(p_codigos, 1), 0) = 0 THEN
        RAISE EXCEPTION 'A estrutura precisa de ao menos um componente';
    END IF;
    IF array_length(p_codigos, 1) <> array_length(p_tipos, 1) THEN
        RAISE EXCEPTION 'Listas de códigos e tipos com tamanhos diferentes';
    END IF;

    -- todo código informado precisa existir
    SELECT string_agg(g.cod, ', ') INTO v_faltando
    FROM unnest(p_codigos) AS g(cod)
    WHERE NOT EXISTS (SELECT 1 FROM componente c WHERE c.codigo = g.cod AND c.ativo);
    IF v_faltando IS NOT NULL THEN
        RAISE EXCEPTION 'Códigos não encontrados: %', v_faltando;
    END IF;

    -- código que aponta para mais de um componente (níveis diferentes na base):
    -- recusa, para não ligar a estrutura ao componente errado
    SELECT string_agg(x.cod, ', ') INTO v_faltando
    FROM (SELECT g.cod
          FROM unnest(p_codigos) AS g(cod)
          JOIN componente c ON c.codigo = g.cod AND c.ativo
          GROUP BY g.cod HAVING count(*) > 1) x;
    IF v_faltando IS NOT NULL THEN
        RAISE EXCEPTION 'Códigos ambíguos (mais de um componente): %', v_faltando;
    END IF;

    DELETE FROM estrutura_componente WHERE id_estrutura = p_id_estrutura;

    INSERT INTO estrutura_componente (id_estrutura, id_componente, semestre_oferta, tipo_vinculo)
    SELECT p_id_estrutura, c.id_componente, 0, g.tipo
    FROM unnest(p_codigos, p_tipos) AS g(cod, tipo)
    JOIN componente c ON c.codigo = g.cod AND c.ativo;

    RETURN QUERY
        SELECT c.codigo::TEXT, c.nome::TEXT, ec.tipo_vinculo::TEXT, ec.semestre_oferta
        FROM estrutura_componente ec
        JOIN componente c ON c.id_componente = ec.id_componente
        WHERE ec.id_estrutura = p_id_estrutura
        ORDER BY ec.tipo_vinculo, ec.semestre_oferta, c.codigo;
END;
$$;


-- ---------------------------------------------------------
-- F14 listar_estruturas_aluno
-- Retorna histórico de estruturas do aluno
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f14_listar_estruturas_aluno(p_matricula CHAR(11))
RETURNS TABLE (id_estrutura BIGINT, codigo TEXT, nome_matriz TEXT,
               data_inicio DATE, data_fim DATE, ativa BOOLEAN)
LANGUAGE sql STABLE AS $$
    SELECT e.id_estrutura, e.codigo::TEXT, e.nome_matriz::TEXT,
           a.data_inicio::DATE, a.data_fim::DATE,
           (a.data_fim IS NULL) AS ativa
    FROM acompanha a
    JOIN estrutura_curricular e ON e.id_estrutura = a.id_estrutura
    WHERE a.matricula = p_matricula
    ORDER BY a.data_inicio DESC;
$$;


-- =========================================================
-- COMO USAR (exemplos; trocar pelos dados reais)
-- =========================================================
-- SELECT * FROM f01_listar_estruturas();
-- SELECT * FROM f02_listar_grade_estrutura(133804382, 'TODOS');
-- SELECT * FROM f03_progresso_estrutura('20240038645', 133804382);
-- SELECT * FROM f04_componentes_liberados('20240038645', 133804382);
-- SELECT * FROM f05_equivalencias_aproveitadas('20240038645', 133804382);
-- SELECT * FROM f06_comparar_estruturas('20240038645');
-- SELECT * FROM f07_progresso_curso('20240038645');
-- SELECT f08_cadastrar_aluno('20240038645', 'Nome do Aluno', 'aluno@ufrn.br', 133804382);
-- SELECT * FROM f09_acompanhar_estrutura('20240038645', 133804382, 'INICIAR');
-- SELECT f10_registrar_conclusao('20240038645', 52790, '2025.1');
-- SELECT f11_remover_conclusao('20240038645', 52790);
-- SELECT * FROM f13_definir_grade_estrutura(133804382, ARRAY['IMD0401','IMD0028'], ARRAY['OBRIGATORIO','OPTATIVO']);
-- SELECT * FROM f14_listar_estruturas_aluno('20240038645');