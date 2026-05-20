import { Sala } from "../../domain/Sala.js";
import { SalaDAO } from "../../database/SalaDAO.js";
import { CriarSalaDTO } from "../dto/SalaDTO.js";

export class SalaService {
  constructor(private salaDAO: SalaDAO) {}

  async cadastrar(dto: CriarSalaDTO): Promise<Sala> {
    const nomeLimpo = dto.nome.trim();

    // Verifica se já existe uma sala com o mesmo nome
    const salaExistente = await this.salaDAO.buscarPorNome(nomeLimpo);
    if (salaExistente) {
      throw new Error("Uma sala com este nome já existe.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    
    // A validação da capacidade é feita no construtor da entidade `Sala`
    const novaSala = new Sala(novoId, nomeLimpo, dto.capacidade);

    await this.salaDAO.salvar(novaSala);
    return novaSala;
  }

  async listar(): Promise<Sala[]> {
    return await this.salaDAO.listarTodas();
  }
}