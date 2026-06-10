import { Request, Response } from "express";
import { ProfessorService } from "../application/services/ProfessorService.js";

export class ProfessorController {
  constructor(private professorService: ProfessorService) {}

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
}