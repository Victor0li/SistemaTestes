import { jest } from '@jest/globals';
import { ProfessorService } from '../../src/application/services/ProfessorService.js';
import { SalaService } from '../../src/application/services/SalaService.js';
import { EventoService } from '../../src/application/services/EventoService.js';
import { ProfessorDAO } from '../../src/database/ProfessorDAO.js';
import { SalaDAO } from '../../src/database/SalaDAO.js';
import { EventoDAO } from '../../src/database/EventoDAO.js';
import { Professor } from '../../src/domain/Professor.js';
import { Sala } from '../../src/domain/Sala.js';
import { Evento } from '../../src/domain/Evento.js';

describe('Testes de Unidade dos Services', () => {
  
  let mockProfessorDAO: jest.Mocked<ProfessorDAO>;
  let mockSalaDAO: jest.Mocked<SalaDAO>;
  let mockEventoDAO: jest.Mocked<EventoDAO>;

  beforeEach(() => {
    mockProfessorDAO = {
      salvar: jest.fn<ProfessorDAO['salvar']>(),
      buscarPorEmail: jest.fn<ProfessorDAO['buscarPorEmail']>(),
      buscarPorId: jest.fn<ProfessorDAO['buscarPorId']>(),
      listarTodos: jest.fn<ProfessorDAO['listarTodos']>()
    } as any;

    mockSalaDAO = {
      salvar: jest.fn<SalaDAO['salvar']>(),
      buscarPorNome: jest.fn<SalaDAO['buscarPorNome']>(),
      buscarPorId: jest.fn<SalaDAO['buscarPorId']>(),
      listarTodas: jest.fn<SalaDAO['listarTodas']>()
    } as any;

    mockEventoDAO = {
      salvar: jest.fn<EventoDAO['salvar']>(),
      buscarPorHorarioESala: jest.fn<EventoDAO['buscarPorHorarioESala']>(),
      buscarPorHorarioEProfessor: jest.fn<EventoDAO['buscarPorHorarioEProfessor']>(),
      listarTodos: jest.fn<EventoDAO['listarTodos']>()
    } as any;
  });

  // Seção de testes do ProfessorService
  describe('ProfessorService - Cenários Avançados', () => {
    test('Teste 1: Deve rejeitar cadastro se o nome do professor for menor que 3 letras', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      // Passando o DTO como objeto conforme a nova assinatura do método
      await expect(service.cadastrar({ nome: "Al", email: "alan@email.com" })).rejects.toThrow(
        "O nome do professor deve ter pelo menos 3 caracteres."
      );
    });

    test('Teste 2: Deve rejeitar e-mails malformados usando regras estritas de formato', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      await expect(service.cadastrar({ nome: "Alan Turing", email: "emailInvalido@" })).rejects.toThrow("Formato de e-mail inválido.");
      await expect(service.cadastrar({ nome: "Alan Turing", email: "@dominio.com" })).rejects.toThrow("Formato de e-mail inválido.");
    });

    test('Teste 3: Deve garantir "Case Insensitivity" bloqueando e-mails iguais com letras maiúsculas', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      mockProfessorDAO.buscarPorEmail.mockResolvedValue(new Professor("id1", "Victor", "victor@escola.com"));

      await expect(service.cadastrar({ nome: "Victor Book", email: "VICTOR@ESCOLA.COM" })).rejects.toThrow(
        "Este e-mail já está cadastrado."
      );
    });
  });

  // Seção de testes do SalaService
  describe('SalaService - Cenários Avançados', () => {
    test('Teste 4: Deve validar limites de capacidade (barrar menor que 2 e maior que 200)', async () => {
      const service = new SalaService(mockSalaDAO);
      
      await expect(service.cadastrar({ nome: "Lab 1", capacidade: 1 })).rejects.toThrow(
        "Domínio: Capacidade da sala fora dos limites institucionais (2 a 200)."
      );
      await expect(service.cadastrar({ nome: "Auditório", capacidade: 201 })).rejects.toThrow(
        "Domínio: Capacidade da sala fora dos limites institucionais (2 a 200)."
      );
    });

    test('Teste 5: Deve remover espaços extras e impedir nomes duplicados ocultos', async () => {
      const service = new SalaService(mockSalaDAO);
      mockSalaDAO.buscarPorNome.mockResolvedValue(new Sala("id", "Laboratório 1", 30));

      await expect(service.cadastrar({ nome: "   Laboratório 1   ", capacidade: 30 })).rejects.toThrow(
        "Uma sala com este nome já existe."
      );
    });
  });

  // Seção de testes do EventoService
  describe('EventoService - Cenários Avançados', () => {
    test('Teste 6: Deve impedir que um Professor dê duas aulas no mesmo horário em salas diferentes', async () => {
      const service = new EventoService(mockEventoDAO, mockProfessorDAO, mockSalaDAO);
      const dataFutura = "2035-12-01T15:00:00.000Z";

      mockProfessorDAO.buscarPorId.mockResolvedValue(new Professor("prof1", "Turing", "alan@email.com"));
      mockSalaDAO.buscarPorId.mockResolvedValue(new Sala("sala2", "Sala Secundária", 20));
      mockEventoDAO.buscarPorHorarioESala.mockResolvedValue(null);
      
      mockEventoDAO.buscarPorHorarioEProfessor.mockResolvedValue(
        new Evento("ev1", "Aula de Cálculo", new Date(dataFutura), "prof1", "sala1")
      );

      await expect(
        service.agendar({ titulo: "Aula de Testes", dataHoraStr: dataFutura, professorId: "prof1", salaId: "sala2" })
      ).rejects.toThrow("Este professor já está alocado em outra sala neste mesmo horário.");
    });

    test('Teste 7: Deve rejeitar agendamentos feitos com datas passadas', async () => {
      const service = new EventoService(mockEventoDAO, mockProfessorDAO, mockSalaDAO);
      const dataPassada = "2020-01-01T10:00:00.000Z";

      await expect(
        service.agendar({ titulo: "Aula Tempos Atrás", dataHoraStr: dataPassada, professorId: "prof1", salaId: "sala1" })
      ).rejects.toThrow("Não é possível agendar eventos em datas passadas."); // <-- Corrigido aqui: trocado 'in' por 'em'
    });

    test('Teste 8: Deve rejeitar títulos de eventos fora do intervalo de 5 a 100 caracteres', async () => {
      const service = new EventoService(mockEventoDAO, mockProfessorDAO, mockSalaDAO);
      const dataFutura = "2035-12-01T15:00:00.000Z";
      const tituloGigante = "A".repeat(101);

      mockProfessorDAO.buscarPorId.mockResolvedValue(new Professor("prof1", "Alan Turing", "alan@email.com"));
      mockSalaDAO.buscarPorId.mockResolvedValue(new Sala("sala1", "Sala Principal", 30));

      await expect(
        service.agendar({ titulo: "Aula", dataHoraStr: dataFutura, professorId: "prof1", salaId: "sala1" })
      ).rejects.toThrow("Domínio: Título do evento muito curto.");
      
      await expect(
        service.agendar({ titulo: tituloGigante, dataHoraStr: dataFutura, professorId: "prof1", salaId: "sala1" })
      ).rejects.toThrow("O título do evento não pode passar de 100 caracteres.");
    });
  });
});