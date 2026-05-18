import express from "express";
import path from "path";
import { fileURLToPath } from "url";
import { 
  InMemoryProfessorRepository, 
  InMemorySalaRepository, 
  InMemoryEventoRepository 
} from "./infra/database/InMemoryRepositories.js";
import { ProfessorService } from "./aplication/services/ProfessorService.js";
import { SalaService } from "./aplication/services/SalaService.js";
import { EventoService } from "./aplication/services/EventoService.js";
import { AppController } from "./infra/http/controllers/AppController.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "../public")));

// Monta as dependências usadas pelo servidor
const professorRepo = new InMemoryProfessorRepository();
const salaRepo = new InMemorySalaRepository();
const eventoRepo = new InMemoryEventoRepository();

const professorService = new ProfessorService(professorRepo);
const salaService = new SalaService(salaRepo);
const eventoService = new EventoService(eventoRepo, professorRepo, salaRepo);

const controller = new AppController(professorService, salaService, eventoService);

// Rotas da API
app.post("/api/professores", (req, res) => controller.cadastrarProfessor(req, res));
app.get("/api/professores", (req, res) => controller.listarProfessores(req, res));

app.post("/api/salas", (req, res) => controller.cadastrarSala(req, res));
app.get("/api/salas", (req, res) => controller.listarSalas(req, res));

app.post("/api/eventos", (req, res) => controller.cadastrarEvento(req, res));
app.get("/api/eventos", (req, res) => controller.listarEventos(req, res));

app.listen(3000, () => {
  console.log("Servidor backend rodando em http://localhost:3000");
});