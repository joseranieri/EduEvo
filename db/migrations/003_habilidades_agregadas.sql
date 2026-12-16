CREATE TABLE habilidades_agregadas (
  edicao INTEGER PRIMARY KEY REFERENCES edicoes(id),
  grupos TEXT NOT NULL CHECK (json_valid(grupos))
) STRICT;
