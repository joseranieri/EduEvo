CREATE TABLE usuarios (
  id INTEGER PRIMARY KEY,
  login TEXT NOT NULL UNIQUE,
  senha TEXT NOT NULL,
  escola TEXT,
  individual INTEGER NOT NULL DEFAULT 0 CHECK (individual IN (0,1)),
  ativo INTEGER NOT NULL DEFAULT 1 CHECK (ativo IN (0,1))
) STRICT;
CREATE TABLE sessoes (
  token TEXT PRIMARY KEY,
  usuario INTEGER NOT NULL REFERENCES usuarios(id),
  expira INTEGER NOT NULL
) STRICT;
CREATE TABLE tentativas (
  login TEXT PRIMARY KEY,
  total INTEGER NOT NULL,
  ate INTEGER NOT NULL
) STRICT;
ALTER TABLE edicoes ADD COLUMN titulo TEXT NOT NULL DEFAULT '';
ALTER TABLE edicoes ADD COLUMN qualidade TEXT NOT NULL DEFAULT '{}';
ALTER TABLE questoes ADD COLUMN eixo_cognitivo TEXT;
CREATE INDEX edicoes_periodo ON edicoes(ano_letivo, ano_escolar, numero);

