import { Evento } from "../domain/Evento.js";
import { db } from "./db.js";

export interface EventoDAO {
  salvar(evento: Evento): Promise<void>;
  buscarPorHorarioESala(dataHora: Date, salaId: string): Promise<Evento | null>;
  buscarPorHorarioEProfessor(dataHora: Date, professorId: string): Promise<Evento | null>;
  listarTodos(): Promise<Evento[]>;

  buscarPorId(id: string): Promise<Evento | null>;
  atualizar(evento: Evento): Promise<void>;
  excluir(id: string): Promise<void>;
}
type EventoRow = {
  id: string;
  titulo: string;
  data_hora: Date;
  professor_id: string;
  sala_id: string;
};

export class PostgresEventoDAO implements EventoDAO {
  
  async salvar(e: Evento): Promise<void> {
    const query = 'INSERT INTO eventos (id, titulo, data_hora, professor_id, sala_id) VALUES ($1, $2, $3, $4, $5)';
    await db.query(query, [e.id, e.titulo, e.dataHora, e.professorId, e.salaId]);
  }

  async buscarPorHorarioESala(dataHora: Date, salaId: string): Promise<Evento | null> {
    const query = 'SELECT * FROM eventos WHERE data_hora = $1 AND sala_id = $2';
    const resultado = await db.query(query, [dataHora, salaId]);
    if (resultado.rows.length === 0) return null;
    const l: EventoRow = resultado.rows[0];
    return new Evento(l.id, l.titulo, l.data_hora, l.professor_id, l.sala_id);
  }

  async buscarPorHorarioEProfessor(dataHora: Date, professorId: string): Promise<Evento | null> {
    const query = 'SELECT * FROM eventos WHERE data_hora = $1 AND professor_id = $2';
    const resultado = await db.query(query, [dataHora, professorId]);
    if (resultado.rows.length === 0) return null;
    const l: EventoRow = resultado.rows[0];
    return new Evento(l.id, l.titulo, l.data_hora, l.professor_id, l.sala_id);
  }

  async listarTodos(): Promise<Evento[]> {
    const query = 'SELECT * FROM eventos';
    const resultado = await db.query(query);
    return resultado.rows.map((l: EventoRow) => new Evento(l.id, l.titulo, l.data_hora, l.professor_id, l.sala_id));
  }

  // NOVO: Buscar Evento por ID
  async buscarPorId(id: string): Promise<Evento | null> {
    const query = 'SELECT * FROM eventos WHERE id = $1';
    const resultado = await db.query(query, [id]);
    if (resultado.rows.length === 0) return null;
    const l: EventoRow = resultado.rows[0];
    return new Evento(l.id, l.titulo, l.data_hora, l.professor_id, l.sala_id);
  }

  // NOVO: Query SQL de Atualização
  async atualizar(e: Evento): Promise<void> {
    const query = 'UPDATE eventos SET titulo = $1, data_hora = $2, professor_id = $3, sala_id = $4 WHERE id = $5';
    await db.query(query, [e.titulo, e.dataHora, e.professorId, e.salaId, e.id]);
  }

  // NOVO: Query SQL de Exclusão
  async excluir(id: string): Promise<void> {
    const query = 'DELETE FROM eventos WHERE id = $1';
    await db.query(query, [id]);
  }
}