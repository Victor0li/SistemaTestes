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
import { criarRotas } from "./routes/routes.js";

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
const eventoService = new EventoService(
  eventoDAO,
  professorDAO,
  salaDAO
);

// Inicializa o controlador HTTP com os serviços
const controller = new AppController(
  professorService,
  salaService,
  eventoService
);

// Registra as rotas da API
app.use("/api", criarRotas(controller));

// Inicia o servidor na porta padrão
const PORT = 3000;

app.listen(PORT, () => {
  console.log(`Servidor backend rodando em http://localhost:${PORT}`);
});