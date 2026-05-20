import { Evento } from "../../domain/Evento.js";
import { EventoDAO } from "../../database/EventoDAO.js";
import { ProfessorDAO } from "../../database/ProfessorDAO.js";
import { SalaDAO } from "../../database/SalaDAO.js";
import { AgendarEventoDTO } from "../dto/EventoDTO.js";

export class EventoService {
  constructor(
    private eventoDAO: EventoDAO,
    private professorDAO: ProfessorDAO,
    private salaDAO: SalaDAO
  ) {}

  async agendar(dto: AgendarEventoDTO): Promise<Evento> {
    const tituloLimpo = dto.titulo.trim();
    
    // Converte a string do DTO em um objeto Date
    const dataHora = new Date(dto.dataHoraStr);
    if (isNaN(dataHora.getTime())) {
      throw new Error("O formato da data e horário fornecido é inválido.");
    }

    if (dataHora.getTime() < Date.now()) {
      throw new Error("Não é possível agendar eventos em datas passadas.");
    }

    // Verifica se o professor existe
    const professor = await this.professorDAO.buscarPorId(dto.professorId);
    if (!professor) {
      throw new Error("Professor não encontrado.");
    }

    // Verifica se a sala existe
    const sala = await this.salaDAO.buscarPorId(dto.salaId);
    if (!sala) {
      throw new Error("Sala não encontrada.");
    }

    // Verifica conflito de horário na mesma sala
    const conflitoSala = await this.eventoDAO.buscarPorHorarioESala(dataHora, dto.salaId);
    if (conflitoSala) {
      throw new Error("Esta sala já está ocupada neste horário.");
    }

    // Verifica se o professor já tem compromisso nesse horário
    const conflitoProfessor = await this.eventoDAO.buscarPorHorarioEProfessor(dataHora, dto.professorId);
    if (conflitoProfessor) {
      throw new Error("Este professor já está alocado em outra sala neste mesmo horário.");
    }

    const novoId = Math.random().toString(36).substring(2, 9);
    
    // O domínio fará a validação do título (tamanho entre 5 e 100)
    const novoEvento = new Evento(novoId, tituloLimpo, dataHora, dto.professorId, dto.salaId);

    await this.eventoDAO.salvar(novoEvento);
    return novoEvento;
  }

  async listar(): Promise<Evento[]> {
    return await this.eventoDAO.listarTodos();
  }
}