import { Sala } from "../../domain/Sala.js";
import { SalaDAO } from "../../database/SalaDAO.js";
import {
  CriarSalaDTO,
  AtualizarSalaDTO
} from "../dto/SalaDTO.js";

export class SalaService {
  constructor(private salaDAO: SalaDAO) {}

  async cadastrar(dto: CriarSalaDTO): Promise<Sala> {
    const nomeLimpo = dto.nome.trim();

    const salaExistente = await this.salaDAO.buscarPorNome(nomeLimpo);
    if (salaExistente) {
      throw new Error("Uma sala com este nome já existe.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    const novaSala = new Sala(novoId, nomeLimpo, dto.capacidade);

    await this.salaDAO.salvar(novaSala);
    return novaSala;
  }

  // NOVO: Método de Edição de Sala
  async editar(id: string, dto: AtualizarSalaDTO): Promise<Sala> {
    const sala = await this.salaDAO.buscarPorId(id);
    if (!sala) {
      throw new Error("Sala não encontrada.");
    }

    const nomeLimpo = dto.nome.trim();

    if (nomeLimpo.toLowerCase() !== sala.nome.toLowerCase()) {
      const nomeEmUso = await this.salaDAO.buscarPorNome(nomeLimpo);
      if (nomeEmUso) {
        throw new Error("Uma sala com este nome já existe.");
      }
    }

    // Instancia o domínio para acionar suas validações de capacidade (2 a 200)
    const salaValidada = new Sala(id, nomeLimpo, dto.capacidade);

    await this.salaDAO.atualizar(salaValidada);
    return salaValidada;
  }

  // NOVO: Método de Exclusão de Sala
  async remover(id: string): Promise<void> {
    const sala = await this.salaDAO.buscarPorId(id);
    if (!sala) {
      throw new Error("Sala não encontrada.");
    }
    await this.salaDAO.excluir(id);
  }

  async listar(): Promise<Sala[]> {
    return await this.salaDAO.listarTodas();
  }
}