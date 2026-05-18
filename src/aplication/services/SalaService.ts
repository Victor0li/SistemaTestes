import { Sala } from "../../domain/entities/Sala.js";
import { ISalaRepository } from "../../domain/repositories/ISalaRepository.js";

export class SalaService {
  constructor(private salaRepository: ISalaRepository) {}

  async cadastrar(nome: string, capacidade: number): Promise<Sala> {
    const nomeLimpo = nome.trim();

    // Busca no repositório (Gargalo 4 resolvido: usando busca segura por nome)
    const salaExistente = await this.salaRepository.buscarPorNome(nomeLimpo);
    if (salaExistente) {
      throw new Error("Uma sala com este nome já existe.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    
    // Deixa a validação matemática de capacidade para o construtor do Domínio:
    const novaSala = new Sala(novoId, nomeLimpo, capacidade);

    await this.salaRepository.salvar(novaSala);
    return novaSala;
  }

  async listar(): Promise<Sala[]> {
    return await this.salaRepository.listarTodas();
  }
}