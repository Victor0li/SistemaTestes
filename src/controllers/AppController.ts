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
      
      // Chama o serviço informando os dados no formato esperado pelo DTO
      const resultado = await this.professorService.cadastrar({ nome, email });
      return res.status(201).json(resultado);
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
      
      // Chama o serviço informando os dados no formato esperado pelo DTO
      const resultado = await this.salaService.cadastrar({ 
        nome, 
        capacidade: Number(capacidade) 
      });
      return res.status(201).json(resultado);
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
      
      // Chama o serviço de agendamento com os dados mapeados pelo DTO
      const resultado = await this.eventoService.agendar({
        titulo,
        dataHoraStr: dataHora, // O DTO mapeia a string vinda do JSON para tratar no Service
        professorId,
        salaId
      });
      return res.status(201).json(resultado);
    } catch (err: any) { 
      return res.status(400).json({ erro: err.message }); 
    }
  }

  async listarEventos(req: Request, res: Response) {
    return res.json(await this.eventoService.listar());
  }
}