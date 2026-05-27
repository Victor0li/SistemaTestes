import { Router } from "express";
import { AppController } from "../controllers/AppController.js";

export function criarRotas(controller: AppController) {
  const router = Router();

  // Rotas de professores
  router.post("/professores", (req, res) =>
    controller.cadastrarProfessor(req, res)
  );

  router.get("/professores", (req, res) =>
    controller.listarProfessores(req, res)
  );

  router.put("/professores/:id", (req, res) =>
    controller.editarProfessor(req, res)
  );

  router.delete("/professores/:id", (req, res) =>
    controller.removerProfessor(req, res)
  );

  // Rotas de salas
  router.post("/salas", (req, res) =>
    controller.cadastrarSala(req, res)
  );

  router.get("/salas", (req, res) =>
    controller.listarSalas(req, res)
  );

  router.put("/salas/:id", (req, res) =>
    controller.editarSala(req, res)
  );

  router.delete("/salas/:id", (req, res) =>
    controller.removerSala(req, res)
  );

  // Rotas de eventos
  router.post("/eventos", (req, res) =>
    controller.agendarEvento(req, res)
  );

  router.get("/eventos", (req, res) =>
    controller.listarEventos(req, res)
  );

  router.put("/eventos/:id", (req, res) =>
    controller.editarEvento(req, res)
  );

  router.delete("/eventos/:id", (req, res) =>
    controller.removerEvento(req, res)
  );

  return router;
}