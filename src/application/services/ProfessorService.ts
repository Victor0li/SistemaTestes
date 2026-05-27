import { Professor } from "../../domain/Professor.js";
import { ProfessorDAO } from "../../database/ProfessorDAO.js";
import {
  CriarProfessorDTO,
  AtualizarProfessorDTO
} from "../dto/ProfessorDTO.js";

export class ProfessorService {
  constructor(private professorDAO: ProfessorDAO) {}

  async cadastrar(dto: CriarProfessorDTO): Promise<Professor> {
    const nomeLimpo = dto.nome.trim();
    const emailNormalizado = dto.email.trim().toLowerCase();

    const professorExistente = await this.professorDAO.buscarPorEmail(emailNormalizado);
    if (professorExistente) {
      throw new Error("Este e-mail já está cadastrado.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    const novoProfessor = new Professor(novoId, nomeLimpo, emailNormalizado);

    await this.professorDAO.salvar(novoProfessor);
    return novoProfessor;
  }

  // NOVO: Método de Edição adaptado ao seu padrão
  async editar(id: string, dto: AtualizarProfessorDTO): Promise<Professor> {
    const professor = await this.professorDAO.buscarPorId(id);
    if (!professor) {
      throw new Error("Professor não encontrado.");
    }

    const nomeLimpo = dto.nome.trim();
    const emailNormalizado = dto.email.trim().toLowerCase();

    // Se o e-mail mudou, verifica se o novo já pertence a outra pessoa
    if (emailNormalizado !== professor.email) {
      const emailEmUso = await this.professorDAO.buscarPorEmail(emailNormalizado);
      if (emailEmUso) {
        throw new Error("Este e-mail já está sendo usado por outro professor.");
      }
    }

    // Instancia o domínio para forçar as validações internas da sua classe Professor
    const professorValidado = new Professor(id, nomeLimpo, emailNormalizado);

    await this.professorDAO.atualizar(professorValidado);
    return professorValidado;
  }

  // NOVO: Método de Exclusão
  async remover(id: string): Promise<void> {
    const professor = await this.professorDAO.buscarPorId(id);
    if (!professor) {
      throw new Error("Professor não encontrado.");
    }
    await this.professorDAO.excluir(id);
  }

  async listar(): Promise<Professor[]> {
    return await this.professorDAO.listarTodos();
  }
}