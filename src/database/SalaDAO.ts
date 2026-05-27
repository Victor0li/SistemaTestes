import { Sala } from "../domain/Sala.js";
import { db } from "./db.js";

export interface SalaDAO {
  salvar(sala: Sala): Promise<void>;
  buscarPorNome(nome: string): Promise<Sala | null>;
  buscarPorId(id: string): Promise<Sala | null>;
  listarTodas(): Promise<Sala[]>;
  atualizar(sala: Sala): Promise<void>; // ADICIONADO
  excluir(id: string): Promise<void>;   // ADICIONADO
}

type SalaRow = {
  id: string;
  nome: string;
  capacidade: number;
};

export class PostgresSalaDAO implements SalaDAO {
  
  async salvar(s: Sala): Promise<void> {
    const query = 'INSERT INTO salas (id, nome, capacidade) VALUES ($1, $2, $3)';
    await db.query(query, [s.id, s.nome, s.capacidade]);
  }

  async buscarPorNome(nome: string): Promise<Sala | null> {
    const query = 'SELECT * FROM salas WHERE LOWER(nome) = LOWER($1)';
    const resultado = await db.query(query, [nome.trim()]);
    if (resultado.rows.length === 0) return null;
    const linha: SalaRow = resultado.rows[0];
    return new Sala(linha.id, linha.nome, linha.capacidade);
  }

  async buscarPorId(id: string): Promise<Sala | null> {
    const query = 'SELECT * FROM salas WHERE id = $1';
    const resultado = await db.query(query, [id]);
    if (resultado.rows.length === 0) return null;
    const linha: SalaRow = resultado.rows[0];
    return new Sala(linha.id, linha.nome, linha.capacidade);
  }

  async listarTodas(): Promise<Sala[]> {
    const query = 'SELECT * FROM salas';
    const resultado = await db.query(query);
    return resultado.rows.map((linha: SalaRow) => new Sala(linha.id, linha.nome, linha.capacidade));
  }

  // NOVO: Query SQL de Atualização
  async atualizar(s: Sala): Promise<void> {
    const query = 'UPDATE salas SET nome = $1, capacidade = $2 WHERE id = $3';
    await db.query(query, [s.nome, s.capacidade, s.id]);
  }

  // NOVO: Query SQL de Exclusão
  async excluir(id: string): Promise<void> {
    const query = 'DELETE FROM salas WHERE id = $1';
    await db.query(query, [id]);
  }
}