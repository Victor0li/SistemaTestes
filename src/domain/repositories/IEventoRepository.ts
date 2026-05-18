import { Evento } from "../entities/Evento.js";

export interface IEventoRepository {
  salvar(evento: Evento): Promise<void>;
  buscarPorHorarioESala(dataHora: Date, salaId: string): Promise<Evento | null>;
  // busca um evento pelo mesmo horário e professor
  buscarPorHorarioEProfessor(dataHora: Date, professorId: string): Promise<Evento | null>;
  listarTodos(): Promise<Evento[]>;
}