PRAGMA foreign_keys = ON;
BEGIN;
CREATE TABLE edicoes (
  id INTEGER PRIMARY KEY,
  escola TEXT NOT NULL,
  ano_letivo INTEGER NOT NULL,
  ano_escolar INTEGER NOT NULL,
  numero INTEGER NOT NULL CHECK (numero > 0),
  versao_matriz TEXT NOT NULL,
  importada_em TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE (escola, ano_letivo, ano_escolar, numero)
) STRICT;

CREATE TABLE questoes (
  edicao INTEGER NOT NULL REFERENCES edicoes(id),
  questao TEXT NOT NULL,
  habilidade TEXT,
  unidade TEXT,
  descricao TEXT,
  maximo REAL NOT NULL CHECK (maximo > 0),
  PRIMARY KEY (edicao, questao),
  UNIQUE (edicao, questao, maximo)
) STRICT;

CREATE TABLE participacoes (
  edicao INTEGER NOT NULL REFERENCES edicoes(id),
  estudante_ref TEXT NOT NULL,
  turma TEXT NOT NULL,
  PRIMARY KEY (edicao, estudante_ref)
) STRICT;

-- Uma célula vazia não gera registro. A chave composta garante a escala da questão.
CREATE TABLE notas (
  edicao INTEGER NOT NULL,
  estudante_ref TEXT NOT NULL,
  questao TEXT NOT NULL,
  maximo REAL NOT NULL,
  valor REAL NOT NULL CHECK (valor BETWEEN 0 AND maximo),
  PRIMARY KEY (edicao, estudante_ref, questao),
  FOREIGN KEY (edicao, estudante_ref) REFERENCES participacoes(edicao, estudante_ref),
  FOREIGN KEY (edicao, questao, maximo) REFERENCES questoes(edicao, questao, maximo)
) STRICT;
CREATE INDEX historico_estudante ON participacoes(estudante_ref, edicao);
CREATE INDEX notas_questao ON notas(edicao, questao);
COMMIT;
