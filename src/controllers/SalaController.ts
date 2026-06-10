import { Request, Response } from "express";
import { SalaService } from "../application/services/SalaService.js";

export class SalaController {
  constructor(private salaService: SalaService) {}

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
}