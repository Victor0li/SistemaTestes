import { Professor } from "../../domain/entities/Professor.js";
import { IProfessorRepository } from "../../domain/repositories/IProfessorRepository.js";

export class ProfessorService {
  constructor(private professorRepository: IProfessorRepository) {}

  async cadastrar(nome: string, email: string): Promise<Professor> {
    // Tratamento e normalização (Responsabilidade do Serviço)
    const nomeLimpo = nome.trim();
    const emailNormalizado = email.trim().toLowerCase();

    // Regra de Negócio que depende de Infraestrutura/Banco
    const professorExistente = await this.professorRepository.buscarPorEmail(emailNormalizado);
    if (professorExistente) {
      throw new Error("Este e-mail já está cadastrado.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    
    // A validação de tamanho e formato acontece AUTOMATICAMENTE aqui dentro:
    const novoProfessor = new Professor(novoId, nomeLimpo, emailNormalizado);

    await this.professorRepository.salvar(novoProfessor);
    return novoProfessor;
  }

  async listar(): Promise<Professor[]> {
    return await this.professorRepository.listarTodos();
  }
}