import { Request, Response } from "express";
import { ProfessorService } from "../../../aplication/services/ProfessorService.js";
import { SalaService } from "../../../aplication/services/SalaService.js";
import { EventoService } from "../../../aplication/services/EventoService.js";

export class AppController {
  constructor(
    private professorService: ProfessorService,
    private salaService: SalaService,
    private eventoService: EventoService
  ) {}

  async cadastrarProfessor(req: Request, res: Response) {
    try {
      const { nome, email } = req.body;
      const resultado = await this.professorService.cadastrar(nome, email);
      return res.status(201).json(resultado);
    } catch (err: any) { return res.status(400).json({ erro: err.message }); }
  }
  async listarProfessores(req: Request, res: Response) {
    return res.json(await this.professorService.listar());
  }

  async cadastrarSala(req: Request, res: Response) {
    try {
      const { nome, capacidade } = req.body;
      const resultado = await this.salaService.cadastrar(nome, Number(capacidade));
      return res.status(201).json(resultado);
    } catch (err: any) { return res.status(400).json({ erro: err.message }); }
  }
  async listarSalas(req: Request, res: Response) {
    return res.json(await this.salaService.listar());
  }

  async cadastrarEvento(req: Request, res: Response) {
    try {
      const { titulo, dataHora, professorId, salaId } = req.body;
      const resultado = await this.eventoService.agendar(titulo, dataHora, professorId, salaId);
      return res.status(201).json(resultado);
    } catch (err: any) { return res.status(400).json({ erro: err.message }); }
  }
  async listarEventos(req: Request, res: Response) {
    return res.json(await this.eventoService.listar());
  }
}