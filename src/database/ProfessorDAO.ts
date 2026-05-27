import { Professor } from "../domain/Professor.js";
import { db } from "./db.js";

export interface ProfessorDAO {
  salvar(professor: Professor): Promise<void>;
  buscarPorEmail(email: string): Promise<Professor | null>;
  buscarPorId(id: string): Promise<Professor | null>;
  listarTodos(): Promise<Professor[]>;

  atualizar(professor: Professor): Promise<void>;
  excluir(id: string): Promise<void>;
}

type ProfessorRow = {
  id: string;
  nome: string;
  email: string;
};

export class PostgresProfessorDAO implements ProfessorDAO {
  
  async salvar(p: Professor): Promise<void> {
    const query = 'INSERT INTO professores (id, nome, email) VALUES ($1, $2, $3)';
    await db.query(query, [p.id, p.nome, p.email]);
  }

  async buscarPorEmail(email: string): Promise<Professor | null> {
    const query = 'SELECT * FROM professores WHERE email = $1';
    const resultado = await db.query(query, [email]);
    if (resultado.rows.length === 0) return null;
    const linha: ProfessorRow = resultado.rows[0];
    return new Professor(linha.id, linha.nome, linha.email);
  }

  async buscarPorId(id: string): Promise<Professor | null> {
    const query = 'SELECT * FROM professores WHERE id = $1';
    const resultado = await db.query(query, [id]);
    if (resultado.rows.length === 0) return null;
    const linha: ProfessorRow = resultado.rows[0];
    return new Professor(linha.id, linha.nome, linha.email);
  }

  async listarTodos(): Promise<Professor[]> {
    const query = 'SELECT * FROM professores';
    const resultado = await db.query(query);
    return resultado.rows.map((linha: ProfessorRow) => new Professor(linha.id, linha.nome, linha.email));
  }

  // NOVO: Query SQL de Atualização
  async atualizar(p: Professor): Promise<void> {
    const query = 'UPDATE professores SET nome = $1, email = $2 WHERE id = $3';
    await db.query(query, [p.nome, p.email, p.id]);
  }

  // NOVO: Query SQL de Exclusão
  async excluir(id: string): Promise<void> {
    const query = 'DELETE FROM professores WHERE id = $1';
    await db.query(query, [id]);
  }
}