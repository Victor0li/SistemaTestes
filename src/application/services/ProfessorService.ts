import { Professor } from "../../domain/Professor.js";
import { ProfessorDAO } from "../../database/ProfessorDAO.js";
import { CriarProfessorDTO } from "../dto/ProfessorDTO.js";

export class ProfessorService {
  constructor(private professorDAO: ProfessorDAO) {}

  // Recebe o DTO de criação de professor
  async cadastrar(dto: CriarProfessorDTO): Promise<Professor> {
    // Limpa e normaliza os campos vindos do DTO
    const nomeLimpo = dto.nome.trim();
    const emailNormalizado = dto.email.trim().toLowerCase();

    // Verifica se o e-mail já está cadastrado
    const professorExistente = await this.professorDAO.buscarPorEmail(emailNormalizado);
    if (professorExistente) {
      throw new Error("Este e-mail já está cadastrado.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    
    // Validação de nome e e-mail é feita na classe de domínio `Professor`
    const novoProfessor = new Professor(novoId, nomeLimpo, emailNormalizado);

    await this.professorDAO.salvar(novoProfessor);
    return novoProfessor;
  }

  async listar(): Promise<Professor[]> {
    return await this.professorDAO.listarTodos();
  }
}