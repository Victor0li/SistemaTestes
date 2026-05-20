CREATE TABLE professores (
    id VARCHAR(50) PRIMARY KEY,
    nome VARCHAR(255) NOT NULL,
    email VARCHAR(255) UNIQUE NOT NULL
);

CREATE TABLE salas (
    id VARCHAR(50) PRIMARY KEY,
    nome VARCHAR(255) UNIQUE NOT NULL,
    capacidade INT NOT NULL
);

CREATE TABLE eventos (
    id VARCHAR(50) PRIMARY KEY,
    titulo VARCHAR(255) NOT NULL,
    data_hora TIMESTAMP NOT NULL,
    professor_id VARCHAR(50) NOT NULL,
    sala_id VARCHAR(50) NOT NULL,
    CONSTRAINT fk_professor FOREIGN KEY (professor_id) REFERENCES professores(id) ON DELETE CASCADE,
    CONSTRAINT fk_sala FOREIGN KEY (sala_id) REFERENCES salas(id) ON DELETE CASCADE
);