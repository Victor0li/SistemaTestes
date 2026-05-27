import { Evento } from "../../domain/Evento.js";
import { EventoDAO } from "../../database/EventoDAO.js";
import { ProfessorDAO } from "../../database/ProfessorDAO.js";
import { SalaDAO } from "../../database/SalaDAO.js";
import {
  AgendarEventoDTO,
  AtualizarEventoDTO
} from "../dto/EventoDTO.js";

export class EventoService {
  constructor(
    private eventoDAO: EventoDAO,
    private professorDAO: ProfessorDAO,
    private salaDAO: SalaDAO
  ) {}

  async agendar(dto: AgendarEventoDTO): Promise<Evento> {
    const tituloLimpo = dto.titulo.trim();
    const dataHora = new Date(dto.dataHoraStr);
    
    if (isNaN(dataHora.getTime())) {
      throw new Error("O formato da data e horário fornecido é inválido.");
    }

    if (dataHora.getTime() < Date.now()) {
      throw new Error("Não é possível agendar eventos em datas passadas.");
    }

    const professor = await this.professorDAO.buscarPorId(dto.professorId);
    if (!professor) {
      throw new Error("Professor não encontrado.");
    }

    const sala = await this.salaDAO.buscarPorId(dto.salaId);
    if (!sala) {
      throw new Error("Sala não encontrada.");
    }

    const conflitoSala = await this.eventoDAO.buscarPorHorarioESala(dataHora, dto.salaId);
    if (conflitoSala) {
      throw new Error("Esta sala já está ocupada neste horário.");
    }

    const conflitoProfessor = await this.eventoDAO.buscarPorHorarioEProfessor(dataHora, dto.professorId);
    if (conflitoProfessor) {
      throw new Error("Este professor já está alocado em outra sala neste mesmo horário.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    const novoEvento = new Evento(novoId, tituloLimpo, dataHora, dto.professorId, dto.salaId);

    await this.eventoDAO.salvar(novoEvento);
    return novoEvento;
  }

  // NOVO: Método de Edição de Evento com checagens de conflito completas
  async editar(id: string, dto: AtualizarEventoDTO): Promise<Evento> {
    const eventoExistente = await this.eventoDAO.buscarPorId(id);
    if (!eventoExistente) {
      throw new Error("Evento não encontrado.");
    }

    const tituloLimpo = dto.titulo.trim();
    const dataHora = new Date(dto.dataHoraStr);

    if (isNaN(dataHora.getTime())) {
      throw new Error("O formato da data e horário fornecido é inválido.");
    }

    if (dataHora.getTime() < Date.now()) {
      throw new Error("Não é possível agendar eventos em datas passadas.");
    }

    const professor = await this.professorDAO.buscarPorId(dto.professorId);
    if (!professor) {
      throw new Error("Professor não encontrado.");
    }

    const sala = await this.salaDAO.buscarPorId(dto.salaId);
    if (!sala) {
      throw new Error("Sala não encontrada.");
    }

    // Só checa conflito se mudar de sala ou de horário
    if (dto.salaId !== eventoExistente.salaId || dataHora.getTime() !== eventoExistente.dataHora.getTime()) {
      const conflitoSala = await this.eventoDAO.buscarPorHorarioESala(dataHora, dto.salaId);
      if (conflitoSala && conflitoSala.id !== id) {
        throw new Error("Esta sala já está ocupada neste horário.");
      }
    }

    // Só checa conflito de professor se mudar de professor ou de horário
    if (dto.professorId !== eventoExistente.professorId || dataHora.getTime() !== eventoExistente.dataHora.getTime()) {
      const conflitoProfessor = await this.eventoDAO.buscarPorHorarioEProfessor(dataHora, dto.professorId);
      if (conflitoProfessor && conflitoProfessor.id !== id) {
        throw new Error("Este professor já está alocado em outra sala neste mesmo horário.");
      }
    }

    const eventoEditado = new Evento(id, tituloLimpo, dataHora, dto.professorId, dto.salaId);
    await this.eventoDAO.atualizar(eventoEditado);
    return eventoEditado;
  }

  // NOVO: Método de Exclusão de Evento
  async remover(id: string): Promise<void> {
    const evento = await this.eventoDAO.buscarPorId(id);
    if (!evento) {
      throw new Error("Evento não encontrado.");
    }
    await this.eventoDAO.excluir(id);
  }

  async listar(): Promise<Evento[]> {
    return await this.eventoDAO.listarTodos();
  }
}