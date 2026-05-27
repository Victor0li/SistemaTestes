import { Request, Response } from "express";
import { ProfessorService } from "../application/services/ProfessorService.js";
import { SalaService } from "../application/services/SalaService.js";
import { EventoService } from "../application/services/EventoService.js";

export class AppController {
  constructor(
    private professorService: ProfessorService,
    private salaService: SalaService,
    private eventoService: EventoService
  ) {}

  async cadastrarProfessor(req: Request, res: Response) {
    try {
      const { nome, email } = req.body;
      const resultado = await this.professorService.cadastrar({ nome, email });
      return res.status(201).json(resultado);
    } catch (err: any) { 
      return res.status(400).json({ erro: err.message }); 
    }
  }

  // NOVO: Editar Professor
  async editarProfessor(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { nome, email } = req.body;
      const resultado = await this.professorService.editar(id, { nome, email });
      return res.json(resultado);
    } catch (err: any) {
      return res.status(400).json({ erro: err.message });
    }
  }

  // NOVO: Remover Professor
  async removerProfessor(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.professorService.remover(id);
      return res.status(204).send();
    } catch (err: any) {
      return res.status(400).json({ erro: err.message });
    }
  }

  async listarProfessores(req: Request, res: Response) {
    return res.json(await this.professorService.listar());
  }

  async cadastrarSala(req: Request, res: Response) {
    try {
      const { nome, capacidade } = req.body;
      const resultado = await this.salaService.cadastrar({ nome, capacidade: Number(capacidade) });
      return res.status(201).json(resultado);
    } catch (err: any) { 
      return res.status(400).json({ erro: err.message }); 
    }
  }

  // NOVO: Editar Sala
  async editarSala(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { nome, capacidade } = req.body;
      const resultado = await this.salaService.editar(id, { nome, capacidade: Number(capacidade) });
      return res.json(resultado);
    } catch (err: any) {
      return res.status(400).json({ erro: err.message });
    }
  }

  // NOVO: Remover Sala
  async removerSala(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.salaService.remover(id);
      return res.status(204).send();
    } catch (err: any) {
      return res.status(400).json({ erro: err.message });
    }
  }

  async listarSalas(req: Request, res: Response) {
    return res.json(await this.salaService.listar());
  }

  async agendarEvento(req: Request, res: Response) {
    try {
      const { titulo, dataHora, professorId, salaId } = req.body;
      const resultado = await this.eventoService.agendar({ titulo, dataHoraStr: dataHora, professorId, salaId });
      return res.status(201).json(resultado);
    } catch (err: any) { 
      return res.status(400).json({ erro: err.message }); 
    }
  }

  // NOVO: Editar Evento
  async editarEvento(req: Request, res: Response) {
    try {
      const { id } = req.params;
      const { titulo, dataHora, professorId, salaId } = req.body;
      const resultado = await this.eventoService.editar(id, { titulo, dataHoraStr: dataHora, professorId, salaId });
      return res.json(resultado);
    } catch (err: any) {
      return res.status(400).json({ erro: err.message });
    }
  }

  // NOVO: Remover Evento
  async removerEvento(req: Request, res: Response) {
    try {
      const { id } = req.params;
      await this.eventoService.remover(id);
      return res.status(204).send();
    } catch (err: any) {
      return res.status(400).json({ erro: err.message });
    }
  }

  async listarEventos(req: Request, res: Response) {
    return res.json(await this.eventoService.listar());
  }
}