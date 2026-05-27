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
      listarTodos: jest.fn<ProfessorDAO['listarTodos']>(),
      atualizar: jest.fn<ProfessorDAO['atualizar']>(),
      excluir: jest.fn<ProfessorDAO['excluir']>()
    } as any;

    mockSalaDAO = {
      salvar: jest.fn<SalaDAO['salvar']>(),
      buscarPorNome: jest.fn<SalaDAO['buscarPorNome']>(),
      buscarPorId: jest.fn<SalaDAO['buscarPorId']>(),
      listarTodas: jest.fn<SalaDAO['listarTodas']>(),
      atualizar: jest.fn<SalaDAO['atualizar']>(),
      excluir: jest.fn<SalaDAO['excluir']>()
    } as any;

    mockEventoDAO = {
      salvar: jest.fn<EventoDAO['salvar']>(),
      buscarPorHorarioESala: jest.fn<EventoDAO['buscarPorHorarioESala']>(),
      buscarPorHorarioEProfessor: jest.fn<EventoDAO['buscarPorHorarioEProfessor']>(),
      listarTodos: jest.fn<EventoDAO['listarTodos']>(),
      buscarPorId: jest.fn<EventoDAO['buscarPorId']>(),
      atualizar: jest.fn<EventoDAO['atualizar']>(),
      excluir: jest.fn<EventoDAO['excluir']>()
    } as any;
  });

  // Seção de testes do ProfessorService
  describe('ProfessorService - Cenários Avançados', () => {
    test('Teste 1: Deve rejeitar cadastro se o nome do professor for menor que 3 letras', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      await expect(service.cadastrar({ nome: "Al", email: "alan@email.com" })).rejects.toThrow("O nome do professor deve ter pelo menos 3 caracteres.");
    });

    test('Teste 2: Deve rejeitar e-mails malformados usando regras estritas de formato', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      await expect(service.cadastrar({ nome: "Alan Turing", email: "emailInvalido@" })).rejects.toThrow("Formato de e-mail inválido.");
      await expect(service.cadastrar({ nome: "Alan Turing", email: "@dominio.com" })).rejects.toThrow("Formato de e-mail inválido.");
    });

    test('Teste 3: Deve garantir "Case Insensitivity" bloqueando e-mails iguais com letras maiúsculas', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      mockProfessorDAO.buscarPorEmail.mockResolvedValue(new Professor("id1", "Victor", "victor@escola.com"));

      await expect(service.cadastrar({ nome: "Victor Book", email: "VICTOR@ESCOLA.COM" })).rejects.toThrow("Este e-mail já está cadastrado.");
    });
  });

  // Seção de testes do SalaService
  describe('SalaService - Cenários Avançados', () => {
    test('Teste 4: Deve validar limites de capacidade (barrar menor que 2 e maior que 200)', async () => {
      const service = new SalaService(mockSalaDAO);
      
      await expect(service.cadastrar({ nome: "Lab 1", capacidade: 1 })).rejects.toThrow("Domínio: Capacidade da sala fora dos limites institucionais (2 a 200).");
      await expect(service.cadastrar({ nome: "Auditório", capacidade: 201 })).rejects.toThrow("Domínio: Capacidade da sala fora dos limites institucionais (2 a 200).");
    });

    test('Teste 5: Deve remover espaços extras e impedir nomes duplicados ocultos', async () => {
      const service = new SalaService(mockSalaDAO);
      mockSalaDAO.buscarPorNome.mockResolvedValue(new Sala("id", "Laboratório 1", 30));

      await expect(service.cadastrar({ nome: "   Laboratório 1   ", capacidade: 30 })).rejects.toThrow("Uma sala com este nome já existe.");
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
      
      mockEventoDAO.buscarPorHorarioEProfessor.mockResolvedValue(new Evento("ev1", "Aula de Cálculo", new Date(dataFutura), "prof1", "sala1"));

      await expect(
        service.agendar({ titulo: "Aula de Testes", dataHoraStr: dataFutura, professorId: "prof1", salaId: "sala2" })
      ).rejects.toThrow("Este professor já está alocado em outra sala neste mesmo horário.");
    });

    test('Teste 7: Deve rejeitar agendamentos feitos com datas passadas', async () => {
      const service = new EventoService(mockEventoDAO, mockProfessorDAO, mockSalaDAO);
      const dataPassada = "2020-01-01T10:00:00.000Z";

      await expect(
        service.agendar({ titulo: "Aula Tempos Atrás", dataHoraStr: dataPassada, professorId: "prof1", salaId: "sala1" })
      ).rejects.toThrow("Não é possível agendar eventos em datas passadas.");
    });

    test('Teste 8: Deve rejeitar títulos de eventos fora do intervalo de 5 a 100 caracteres', async () => {
      const service = new EventoService(mockEventoDAO, mockProfessorDAO, mockSalaDAO);
      const dataFutura = "2035-12-01T15:00:00.000Z";
      const tituloGigante = "A".repeat(101);

      mockProfessorDAO.buscarPorId.mockResolvedValue(new Professor("prof1", "Alan Turing", "alan@email.com"));
      mockSalaDAO.buscarPorId.mockResolvedValue(new Sala("sala1", "Sala Principal", 30));

      await expect(service.agendar({ titulo: "Aula", dataHoraStr: dataFutura, professorId: "prof1", salaId: "sala1" })).rejects.toThrow("Domínio: Título do evento muito curto.");
      await expect(service.agendar({ titulo: tituloGigante, dataHoraStr: dataFutura, professorId: "prof1", salaId: "sala1" })).rejects.toThrow("O título do evento não pode passar de 100 caracteres.");
    });
  });

  // Seção de testes do ProfessorService - Editar e Excluir
  describe('ProfessorService - Editar e Excluir', () => {
    test('Teste 9: Deve editar professor existente com sucesso', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      mockProfessorDAO.buscarPorId.mockResolvedValue(new Professor("prof1", "Alan", "alan@email.com"));
      mockProfessorDAO.buscarPorEmail.mockResolvedValue(null);

      const resultado = await service.editar("prof1", { nome: "Alan Turing", email: "turing@email.com" });

      expect(resultado.nome).toBe("Alan Turing");
      expect(mockProfessorDAO.atualizar).toHaveBeenCalled();
    });

    test('Teste 10: Deve rejeitar edição de professor inexistente', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      mockProfessorDAO.buscarPorId.mockResolvedValue(null);

      await expect(
        service.editar("prof999", { nome: "Novo Nome", email: "novo@email.com" })
      ).rejects.toThrow("Professor não encontrado.");
    });

    test('Teste 11: Deve excluir professor existente', async () => {
      const service = new ProfessorService(mockProfessorDAO);
      mockProfessorDAO.buscarPorId.mockResolvedValue(new Professor("prof1", "Alan", "alan@email.com"));

      await service.remover("prof1");
      expect(mockProfessorDAO.excluir).toHaveBeenCalledWith("prof1");
    });
  });

  // Seção de testes do SalaService - Editar e Excluir
  describe('SalaService - Editar e Excluir', () => {
    test('Teste 12: Deve editar sala existente com sucesso', async () => {
      const service = new SalaService(mockSalaDAO);
      mockSalaDAO.buscarPorId.mockResolvedValue(new Sala("s1", "Sala 1", 20));
      mockSalaDAO.buscarPorNome.mockResolvedValue(null);

      const resultado = await service.editar("s1", { nome: "Sala Nova", capacidade: 40 });

      expect(resultado.nome).toBe("Sala Nova");
      expect(mockSalaDAO.atualizar).toHaveBeenCalled();
    });

    test('Teste 13: Deve impedir alterar sala para um nome já existente', async () => {
      const service = new SalaService(mockSalaDAO);
      mockSalaDAO.buscarPorId.mockResolvedValue(new Sala("s1", "Sala Original", 20));
      mockSalaDAO.buscarPorNome.mockResolvedValue(new Sala("s2", "Sala Nova", 30));

      await expect(
        service.editar("s1", { nome: "Sala Nova", capacidade: 30 })
      ).rejects.toThrow("Uma sala com este nome já existe.");
    });

    test('Teste 14: Deve excluir sala existente', async () => {
      const service = new SalaService(mockSalaDAO);
      mockSalaDAO.buscarPorId.mockResolvedValue(new Sala("s1", "Sala Teste", 20));

      await service.remover("s1");
      expect(mockSalaDAO.excluir).toHaveBeenCalledWith("s1");
    });
  });

  // Seção de testes do EventoService - Editar e Excluir
  describe('EventoService - Editar e Excluir', () => {
    test('Teste 15: Deve editar evento existente sem conflitos', async () => {
      const service = new EventoService(mockEventoDAO, mockProfessorDAO, mockSalaDAO);
      const dataFutura = "2035-12-01T15:00:00.000Z";

      mockEventoDAO.buscarPorId.mockResolvedValue(new Evento("ev1", "Evento", new Date(dataFutura), "prof1", "sala1"));
      mockProfessorDAO.buscarPorId.mockResolvedValue(new Professor("prof1", "Alan", "alan@email.com"));
      mockSalaDAO.buscarPorId.mockResolvedValue(new Sala("sala1", "Sala Principal", 30));

      const resultado = await service.editar("ev1", { titulo: "Evento Atualizado", dataHoraStr: dataFutura, professorId: "prof1", salaId: "sala1" });

      expect(resultado.titulo).toBe("Evento Atualizado");
      expect(mockEventoDAO.atualizar).toHaveBeenCalled();
    });

    test('Teste 16: Deve impedir edição para sala ocupada no mesmo horário', async () => {
      const service = new EventoService(mockEventoDAO, mockProfessorDAO, mockSalaDAO);
      const dataFutura = "2035-12-01T15:00:00.000Z";

      mockEventoDAO.buscarPorId.mockResolvedValue(new Evento("ev1", "Evento", new Date(dataFutura), "prof1", "sala1"));
      mockProfessorDAO.buscarPorId.mockResolvedValue(new Professor("prof1", "Alan", "alan@email.com"));
      mockSalaDAO.buscarPorId.mockResolvedValue(new Sala("sala2", "Sala Nova", 20));
      mockEventoDAO.buscarPorHorarioESala.mockResolvedValue(new Evento("ev2", "Outro Evento", new Date(dataFutura), "prof2", "sala2"));

      await expect(
        service.editar("ev1", { titulo: "Novo Evento", dataHoraStr: dataFutura, professorId: "prof1", salaId: "sala2" })
      ).rejects.toThrow("Esta sala já está ocupada neste horário.");
    });

    test('Teste 17: Deve excluir evento existente', async () => {
      const service = new EventoService(mockEventoDAO, mockProfessorDAO, mockSalaDAO);
      mockEventoDAO.buscarPorId.mockResolvedValue(new Evento("ev1", "Evento", new Date(), "prof1", "sala1"));

      await service.remover("ev1");
      expect(mockEventoDAO.excluir).toHaveBeenCalledWith("ev1");
    });
  });
});