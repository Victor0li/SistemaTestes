import { Router } from "express";
import { ProfessorController } from "../controllers/ProfessorController.js";
import { SalaController } from "../controllers/SalaController.js";
import { EventoController } from "../controllers/EventoController.js";

export function criarRotas(
  professorController: ProfessorController,
  salaController: SalaController,
  eventoController: EventoController
) {
  const router = Router();

  // Rotas de professores
  router.post("/professores", async (req, res, next) => {
    try { await professorController.cadastrarProfessor(req, res); } catch (e) { next(e); }
  });

  router.get("/professores", async (req, res, next) => {
    try { await professorController.listarProfessores(req, res); } catch (e) { next(e); }
  });

  router.put("/professores/:id", async (req, res, next) => {
    try { await professorController.editarProfessor(req, res); } catch (e) { next(e); }
  });

  router.delete("/professores/:id", async (req, res, next) => {
    try { await professorController.removerProfessor(req, res); } catch (e) { next(e); }
  });

  // Rotas de salas
  router.post("/salas", async (req, res, next) => {
    try { await salaController.cadastrarSala(req, res); } catch (e) { next(e); }
  });

  router.get("/salas", async (req, res, next) => {
    try { await salaController.listarSalas(req, res); } catch (e) { next(e); }
  });

  router.put("/salas/:id", async (req, res, next) => {
    try { await salaController.editarSala(req, res); } catch (e) { next(e); }
  });

  router.delete("/salas/:id", async (req, res, next) => {
    try { await salaController.removerSala(req, res); } catch (e) { next(e); }
  });

  // Rotas de eventos
  router.post("/eventos", async (req, res, next) => {
    try { await eventoController.agendarEvento(req, res); } catch (e) { next(e); }
  });

  router.get("/eventos", async (req, res, next) => {
    try { await eventoController.listarEventos(req, res); } catch (e) { next(e); }
  });

  router.put("/eventos/:id", async (req, res, next) => {
    try { await eventoController.editarEvento(req, res); } catch (e) { next(e); }
  });

  router.delete("/eventos/:id", async (req, res, next) => {
    try { await eventoController.removerEvento(req, res); } catch (e) { next(e); }
  });

  return router;
}