import { Evento } from "../../domain/entities/Evento.js";
import { IEventoRepository } from "../../domain/repositories/IEventoRepository.js";
import { IProfessorRepository } from "../../domain/repositories/IProfessorRepository.js";
import { ISalaRepository } from "../../domain/repositories/ISalaRepository.js";

export class EventoService {
  constructor(
    private eventoRepository: IEventoRepository,
    private professorRepository: IProfessorRepository,
    private salaRepository: ISalaRepository
  ) {}

  async agendar(titulo: string, dataHoraStr: string, professorId: string, salaId: string): Promise<Evento> {
    const tituloLimpo = titulo.trim();
    
    const dataHora = new Date(dataHoraStr);
    if (isNaN(dataHora.getTime())) {
      throw new Error("O formato da data e horário fornecido é inválido.");
    }

    if (dataHora.getTime() < Date.now()) {
      throw new Error("Não é possível agendar eventos em datas passadas.");
    }

    const professor = await this.professorRepository.buscarPorId(professorId);
    if (!professor) {
      throw new Error("Professor não encontrado.");
    }

    const sala = await this.salaRepository.buscarPorId(salaId);
    if (!sala) {
      throw new Error("Sala não encontrada.");
    }

    // Verifica se a sala já está ocupada
    const conflitoSala = await this.eventoRepository.buscarPorHorarioESala(dataHora, salaId);
    if (conflitoSala) {
      throw new Error("Esta sala já está ocupada neste horário.");
    }

    // Verifica se o professor já está reservado em outro evento
    const conflitoProfessor = await this.eventoRepository.buscarPorHorarioEProfessor(dataHora, professorId);
    if (conflitoProfessor) {
      throw new Error("Este professor já está alocado em outra sala neste mesmo horário.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    const novoEvento = new Evento(novoId, tituloLimpo, dataHora, professorId, salaId);

    await this.eventoRepository.salvar(novoEvento);
    return novoEvento;
  }

  async listar(): Promise<Evento[]> {
    return await this.eventoRepository.listarTodos();
  }
}