-- =========================================================
-- Funções do banco (F01–F11, F13)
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
-- F02 listar_grade_enfase
-- p_tipo: 'OBRIGATORIO', 'OPTATIVO' ou 'TODOS'
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f02_listar_grade_enfase(p_id_enfase INT, p_tipo TEXT DEFAULT 'TODOS')
RETURNS TABLE (codigo TEXT, nome TEXT, ch_total INT, tipo TEXT, modalidade TEXT,
               pre_requisitos TEXT, equivalentes TEXT)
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
    SELECT c.codigo::TEXT, c.nome::TEXT, c.ch_total, cp.tipo::TEXT, c.modalidade::TEXT,
           pt.txt, et.txt
    FROM compoe cp
    JOIN componente c    ON c.id_componente  = cp.id_componente
    LEFT JOIN pre_txt pt ON pt.id_componente = cp.id_componente
    LEFT JOIN eq_txt  et ON et.id_componente = cp.id_componente
    WHERE cp.id_enfase = p_id_enfase
      AND c.ativo
      AND (p_tipo = 'TODOS' OR cp.tipo = p_tipo)
    ORDER BY cp.tipo, c.codigo;
$$;


-- ---------------------------------------------------------
-- F03 progresso_enfase
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f03_progresso_enfase(p_matricula CHAR(11), p_id_enfase INT)
RETURNS TABLE (ch_obrigatoria BIGINT, horas_cumpridas BIGINT,
               horas_restantes BIGINT, percentual NUMERIC)
LANGUAGE sql STABLE AS $$
    WITH base AS (
        SELECT COALESCE(SUM(c.ch_total), 0) AS total,
               COALESCE(SUM(c.ch_total) FILTER (
                   WHERE cp.id_componente IN (SELECT id_componente FROM fn_cumpridos(p_matricula))
               ), 0) AS feitas
        FROM compoe cp
        JOIN componente c ON c.id_componente = cp.id_componente
        WHERE cp.id_enfase = p_id_enfase
          AND cp.tipo = 'OBRIGATORIO'
    )
    SELECT total, feitas, total - feitas,
           CASE WHEN total = 0 THEN 0 ELSE ROUND(feitas * 100.0 / total, 1) END
    FROM base;
$$;


-- ---------------------------------------------------------
-- F04 componentes_liberados
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f04_componentes_liberados(p_matricula CHAR(11), p_id_enfase INT)
RETURNS TABLE (codigo TEXT, nome TEXT, ch_total INT, tipo TEXT, modalidade TEXT)
LANGUAGE sql STABLE AS $$
    WITH cumprido AS (SELECT id_componente FROM fn_cumpridos(p_matricula))
    SELECT c.codigo::TEXT, c.nome::TEXT, c.ch_total, cp.tipo::TEXT, c.modalidade::TEXT
    FROM compoe cp
    JOIN componente c ON c.id_componente = cp.id_componente
    WHERE cp.id_enfase = p_id_enfase
      AND c.ativo
      AND cp.id_componente NOT IN (SELECT id_componente FROM cumprido)
      AND (
            NOT EXISTS (SELECT 1 FROM pre_requisito p
                        WHERE p.id_componente = cp.id_componente)
         OR EXISTS (SELECT 1 FROM pre_requisito p
                    WHERE p.id_componente = cp.id_componente
                    GROUP BY p.grupo_alternativa
                    HAVING bool_and(p.id_exigido IN (SELECT id_componente FROM cumprido)))
          )
    ORDER BY cp.tipo, c.codigo;
$$;


-- ---------------------------------------------------------
-- F05 equivalencias_aproveitadas
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f05_equivalencias_aproveitadas(p_matricula CHAR(11), p_id_enfase INT)
RETURNS TABLE (componente_enfase TEXT, nome_enfase TEXT, tipo TEXT,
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
    SELECT alvo.codigo::TEXT, alvo.nome::TEXT, cp.tipo::TEXT,
           fez.codigo::TEXT, fez.nome::TEXT, fez.modalidade::TEXT,
           cc.semestre_conclusao::TEXT
    FROM compoe cp
    JOIN componente   alvo ON alvo.id_componente = cp.id_componente
    JOIN grupos_ok    g    ON g.id_componente    = cp.id_componente
    JOIN equivalencia eq   ON eq.id_componente   = g.id_componente
                          AND eq.grupo_alternativa = g.grupo_alternativa
    JOIN componente   fez  ON fez.id_componente  = eq.id_equivalente
    JOIN concl        cc   ON cc.id_componente   = eq.id_equivalente
    WHERE cp.id_enfase = p_id_enfase
      AND cp.id_componente NOT IN (SELECT id_componente FROM concl)
    ORDER BY alvo.codigo, g.grupo_alternativa;
$$;


-- ---------------------------------------------------------
-- F06 comparar_enfases
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f06_comparar_enfases(p_matricula CHAR(11))
RETURNS TABLE (nome TEXT, ch_obrigatoria BIGINT, horas_cumpridas BIGINT,
               percentual NUMERIC, faltantes BIGINT, acompanha BOOLEAN)
LANGUAGE sql STABLE AS $$
    WITH cumprido AS (SELECT id_componente FROM fn_cumpridos(p_matricula)),
    por_enfase AS (
        SELECT e.id_enfase, e.nome,
               COALESCE(SUM(c.ch_total), 0) AS total,
               COALESCE(SUM(c.ch_total) FILTER (
                   WHERE cp.id_componente IN (SELECT id_componente FROM cumprido)), 0) AS feitas,
               COUNT(cp.id_componente) FILTER (
                   WHERE cp.id_componente NOT IN (SELECT id_componente FROM cumprido)) AS falta
        FROM enfase e
        LEFT JOIN compoe cp    ON cp.id_enfase = e.id_enfase AND cp.tipo = 'OBRIGATORIO'
        LEFT JOIN componente c ON c.id_componente = cp.id_componente
        GROUP BY e.id_enfase, e.nome
    )
    SELECT pe.nome::TEXT, pe.total, pe.feitas,
           CASE WHEN pe.total = 0 THEN 0 ELSE ROUND(pe.feitas * 100.0 / pe.total, 1) END,
           pe.falta,
           EXISTS (SELECT 1 FROM acompanha a
                   WHERE a.matricula = p_matricula AND a.id_enfase = pe.id_enfase)
    FROM por_enfase pe
    ORDER BY pe.nome;
$$;


-- ---------------------------------------------------------
-- F07 progresso_curso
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
-- F09 acompanhar_enfase  (R10)
-- p_acao: 'ACOMPANHAR' ou 'DEIXAR'
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f09_acompanhar_enfase(p_matricula CHAR(11), p_id_enfase INT, p_acao TEXT)
RETURNS TABLE (nome TEXT, data_inicio DATE)
LANGUAGE plpgsql AS $$
#variable_conflict use_column
BEGIN
    IF p_acao = 'ACOMPANHAR' THEN
        INSERT INTO acompanha (matricula, id_enfase)
        VALUES (p_matricula, p_id_enfase)
        ON CONFLICT (matricula, id_enfase) DO NOTHING;
    ELSIF p_acao = 'DEIXAR' THEN
        DELETE FROM acompanha a
        WHERE a.matricula = p_matricula AND a.id_enfase = p_id_enfase;
    ELSE
        RAISE EXCEPTION 'Ação inválida: use ACOMPANHAR ou DEIXAR';
    END IF;

    RETURN QUERY
        SELECT e.nome::TEXT, a.data_inicio::DATE
        FROM acompanha a
        JOIN enfase e ON e.id_enfase = a.id_enfase
        WHERE a.matricula = p_matricula
        ORDER BY e.nome;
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
-- F13 definir_grade_enfase  (R4, R5, R6)
-- p_codigos e p_tipos: listas na mesma ordem
-- a função inteira é atômica: se der erro, nada muda
-- ---------------------------------------------------------
CREATE OR REPLACE FUNCTION f13_definir_grade_enfase(p_nome TEXT, p_codigos TEXT[], p_tipos TEXT[])
RETURNS TABLE (codigo TEXT, nome TEXT, tipo TEXT)
LANGUAGE plpgsql AS $$
#variable_conflict use_column
DECLARE
    v_id        INT;
    v_faltando  TEXT;
BEGIN
    IF coalesce(array_length(p_codigos, 1), 0) = 0 THEN
        RAISE EXCEPTION 'A ênfase precisa de ao menos um componente (R5)';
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
    -- recusa, para não ligar a ênfase ao componente errado (relatório 4.3b)
    SELECT string_agg(x.cod, ', ') INTO v_faltando
    FROM (SELECT g.cod
          FROM unnest(p_codigos) AS g(cod)
          JOIN componente c ON c.codigo = g.cod AND c.ativo
          GROUP BY g.cod HAVING count(*) > 1) x;
    IF v_faltando IS NOT NULL THEN
        RAISE EXCEPTION 'Códigos ambíguos (mais de um componente): %', v_faltando;
    END IF;

    INSERT INTO enfase (nome) VALUES (p_nome)
    ON CONFLICT (nome) DO NOTHING;
    SELECT e.id_enfase INTO v_id FROM enfase e WHERE e.nome = p_nome;

    DELETE FROM compoe WHERE id_enfase = v_id;

    INSERT INTO compoe (id_enfase, id_componente, tipo)
    SELECT v_id, c.id_componente, g.tipo
    FROM unnest(p_codigos, p_tipos) AS g(cod, tipo)
    JOIN componente c ON c.codigo = g.cod AND c.ativo;

    RETURN QUERY
        SELECT c.codigo::TEXT, c.nome::TEXT, cp.tipo::TEXT
        FROM compoe cp
        JOIN componente c ON c.id_componente = cp.id_componente
        WHERE cp.id_enfase = v_id
        ORDER BY cp.tipo, c.codigo;
END;
$$;


-- =========================================================
-- COMO USAR (exemplos; trocar pelos dados reais)
-- =========================================================
-- SELECT * FROM f01_listar_estruturas();
-- SELECT * FROM f02_listar_grade_enfase(1, 'TODOS');
-- SELECT * FROM f03_progresso_enfase('20240038645', 1);
-- SELECT * FROM f04_componentes_liberados('20240038645', 1);
-- SELECT * FROM f05_equivalencias_aproveitadas('20240038645', 1);
-- SELECT * FROM f06_comparar_enfases('20240038645');
-- SELECT * FROM f07_progresso_curso('20240038645');
-- SELECT f08_cadastrar_aluno('20240038645', 'Nome do Aluno', 'aluno@ufrn.br', 133804382);
-- SELECT * FROM f09_acompanhar_enfase('20240038645', 1, 'ACOMPANHAR');
-- SELECT f10_registrar_conclusao('20240038645', 52790, '2025.1');
-- SELECT f11_remover_conclusao('20240038645', 52790);
-- SELECT * FROM f13_definir_grade_enfase('ENGENHARIA DE SOFTWARE',
--          ARRAY['IMD0401','IMD0028'], ARRAY['OBRIGATORIO','OPTATIVO']);
