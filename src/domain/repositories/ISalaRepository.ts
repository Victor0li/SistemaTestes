import { Sala } from "../entities/Sala.js";

export interface ISalaRepository {
  salvar(sala: Sala): Promise<void>;
  buscarPorNome(nome: string): Promise<Sala | null>;
  buscarPorId(id: string): Promise<Sala | null>;
  listarTodas(): Promise<Sala[]>;
}