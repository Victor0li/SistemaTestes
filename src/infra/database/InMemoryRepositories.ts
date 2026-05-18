import { Professor } from "../../domain/entities/Professor.js";
import { Sala } from "../../domain/entities/Sala.js";
import { Evento } from "../../domain/entities/Evento.js";
import { IProfessorRepository } from "../../domain/repositories/IProfessorRepository.js";
import { ISalaRepository } from "../../domain/repositories/ISalaRepository.js";
import { IEventoRepository } from "../../domain/repositories/IEventoRepository.js";

export class InMemoryProfessorRepository implements IProfessorRepository {
  public professores: Professor[] = [];
  async salvar(p: Professor) { this.professores.push(p); }
  async buscarPorEmail(email: string) { return this.professores.find(p => p.email === email) || null; }
  async buscarPorId(id: string) { return this.professores.find(p => p.id === id) || null; }
  async listarTodos() { return this.professores; }
}

export class InMemorySalaRepository implements ISalaRepository {
  public salas: Sala[] = [];
  async salvar(s: Sala) { this.salas.push(s); }
  async buscarPorNome(nome: string) { 
    const nomeNormalizado = nome.trim().toLowerCase();
    return this.salas.find(s => s.nome.trim().toLowerCase() === nomeNormalizado) || null; 
  }
  
  async buscarPorId(id: string) { return this.salas.find(s => s.id === id) || null; }
  async listarTodas() { return this.salas; }
}

export class InMemoryEventoRepository implements IEventoRepository {
  public eventos: Evento[] = [];
  async salvar(e: Evento) { this.eventos.push(e); }
  async buscarPorHorarioESala(dataHora: Date, salaId: string) {
    return this.eventos.find(e => e.dataHora.getTime() === dataHora.getTime() && e.salaId === salaId) || null;
  }
  // Nova implementação do método da interface:
  async buscarPorHorarioEProfessor(dataHora: Date, professorId: string) {
    return this.eventos.find(e => e.dataHora.getTime() === dataHora.getTime() && e.professorId === professorId) || null;
  }
  async listarTodos() { return this.eventos; }
}