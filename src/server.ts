import express from "express";
import path from "path";
import { fileURLToPath } from "url";

// Importações de infraestrutura (DAOs conectados ao Postgres)
import { PostgresProfessorDAO } from "./database/ProfessorDAO.js";
import { PostgresSalaDAO } from "./database/SalaDAO.js";
import { PostgresEventoDAO } from "./database/EventoDAO.js";

// Importações das regras de negócio (services) e do controlador HTTP
import { ProfessorService } from "./application/services/ProfessorService.js";
import { SalaService } from "./application/services/SalaService.js";
import { EventoService } from "./application/services/EventoService.js";
import { AppController } from "./controllers/AppController.js";

const app = express();
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Configura caminhos estáticos do frontend
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
app.use(express.static(path.join(__dirname, "../public")));

// Instancia os DAOs (acesso ao banco)
const professorDAO = new PostgresProfessorDAO();
const salaDAO = new PostgresSalaDAO();
const eventoDAO = new PostgresEventoDAO();

// Cria os serviços injetando as dependências necessárias
const professorService = new ProfessorService(professorDAO);
const salaService = new SalaService(salaDAO);
const eventoService = new EventoService(eventoDAO, professorDAO, salaDAO);

// Inicializa o controlador HTTP com os serviços
const controller = new AppController(professorService, salaService, eventoService);

// Rotas da API
app.post("/api/professores", (req, res) => controller.cadastrarProfessor(req, res));
app.get("/api/professores", (req, res) => controller.listarProfessores(req, res));

app.post("/api/salas", (req, res) => controller.cadastrarSala(req, res));
app.get("/api/salas", (req, res) => controller.listarSalas(req, res));

app.post("/api/eventos", (req, res) => controller.agendarEvento(req, res));
app.get("/api/eventos", (req, res) => controller.listarEventos(req, res));

// Inicia o servidor na porta padrão
const PORT = 3000;
app.listen(PORT, () => {
  console.log(`Servidor backend rodando em http://localhost:${PORT}`);
});