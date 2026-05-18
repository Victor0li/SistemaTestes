import { Professor } from "../entities/Professor.js";

export interface IProfessorRepository {
  salvar(professor: Professor): Promise<void>;
  buscarPorEmail(email: string): Promise<Professor | null>;
  buscarPorId(id: string): Promise<Professor | null>;
  listarTodos(): Promise<Professor[]>;
}