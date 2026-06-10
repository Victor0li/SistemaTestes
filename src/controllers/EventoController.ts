import { Request, Response } from "express";
import { EventoService } from "../application/services/EventoService.js";

export class EventoController {
  constructor(private eventoService: EventoService) {}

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