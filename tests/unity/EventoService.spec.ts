import { jest } from '@jest/globals';
import { ProfessorService } from '../../src/aplication/services/ProfessorService.js';
import { SalaService } from '../../src/aplication/services/SalaService.js';
import { EventoService } from '../../src/aplication/services/EventoService.js';
import { IProfessorRepository } from '../../src/domain/repositories/IProfessorRepository.js';
import { ISalaRepository } from '../../src/domain/repositories/ISalaRepository.js';
import { IEventoRepository } from '../../src/domain/repositories/IEventoRepository.js';
import { Professor } from '../../src/domain/entities/Professor.js';
import { Sala } from '../../src/domain/entities/Sala.js';
import { Evento } from '../../src/domain/entities/Evento.js';

describe('Testes de Unidade dos Services', () => {
  
  let mockProfessorRepo: jest.Mocked<IProfessorRepository>;
  let mockSalaRepo: jest.Mocked<ISalaRepository>;
  let mockEventoRepo: jest.Mocked<IEventoRepository>;

  beforeEach(() => {
    mockProfessorRepo = {
      salvar: jest.fn<IProfessorRepository['salvar']>(),
      buscarPorEmail: jest.fn<IProfessorRepository['buscarPorEmail']>(),
      buscarPorId: jest.fn<IProfessorRepository['buscarPorId']>(),
      listarTodos: jest.fn<IProfessorRepository['listarTodos']>()
    } as any;

    mockSalaRepo = {
      salvar: jest.fn<ISalaRepository['salvar']>(),
      buscarPorNome: jest.fn<ISalaRepository['buscarPorNome']>(),
      buscarPorId: jest.fn<ISalaRepository['buscarPorId']>(),
      listarTodas: jest.fn<ISalaRepository['listarTodas']>()
    } as any;

    mockEventoRepo = {
      salvar: jest.fn<IEventoRepository['salvar']>(),
      buscarPorHorarioESala: jest.fn<IEventoRepository['buscarPorHorarioESala']>(),
      buscarPorHorarioEProfessor: jest.fn<IEventoRepository['buscarPorHorarioEProfessor']>(),
      listarTodos: jest.fn<IEventoRepository['listarTodos']>()
    } as any;
  });

  // Seção de testes do ProfessorService
  describe('ProfessorService - Cenários Avançados', () => {
    test('Teste 1: Deve rejeitar cadastro se o nome do professor for menor que 3 letras', async () => {
      const service = new ProfessorService(mockProfessorRepo);
      await expect(service.cadastrar("Al", "alan@email.com")).rejects.toThrow(
        "O nome do professor deve ter pelo menos 3 caracteres."
      );
    });

    test('Teste 2: Deve rejeitar e-mails malformados usando regras estritas de formato', async () => {
      const service = new ProfessorService(mockProfessorRepo);
      await expect(service.cadastrar("Alan Turing", "emailInvalido@")).rejects.toThrow("Formato de e-mail inválido.");
      await expect(service.cadastrar("Alan Turing", "@dominio.com")).rejects.toThrow("Formato de e-mail inválido.");
    });

    test('Teste 3: Deve garantir "Case Insensitivity" bloqueando e-mails iguais com letras maiúsculas', async () => {
      const service = new ProfessorService(mockProfessorRepo);
      // simula e-mail já cadastrado
      mockProfessorRepo.buscarPorEmail.mockResolvedValue(new Professor("id1", "Victor", "victor@escola.com"));

      await expect(service.cadastrar("Victor Book", "VICTOR@ESCOLA.COM")).rejects.toThrow(
        "Este e-mail já está cadastrado."
      );
    });
  });

  // Seção de testes do SalaService
  describe('SalaService - Cenários Avançados', () => {
    test('Teste 4: Deve validar limites de capacidade (barrar menor que 2 e maior que 200)', async () => {
      const service = new SalaService(mockSalaRepo);
      
      // Atualizado com a nova string de erro do Domínio
      await expect(service.cadastrar("Lab 1", 1)).rejects.toThrow(
        "Domínio: Capacidade da sala fora dos limites institucionais (2 a 200)."
      );
      await expect(service.cadastrar("Auditório", 201)).rejects.toThrow(
        "Domínio: Capacidade da sala fora dos limites institucionais (2 a 200)."
      );
    });

    test('Teste 5: Deve remover espaços extras e impedir nomes duplicados ocultos', async () => {
      const service = new SalaService(mockSalaRepo);
      mockSalaRepo.buscarPorNome.mockResolvedValue(new Sala("id", "Laboratório 1", 30));

      await expect(service.cadastrar("   Laboratório 1   ", 30)).rejects.toThrow(
        "Uma sala com este nome já existe."
      );
    });
  });

  // Seção de testes do EventoService
  describe('EventoService - Cenários Avançados', () => {
    test('Teste 6: Deve impedir que um Professor dê duas aulas no mesmo horário em salas diferentes', async () => {
      const service = new EventoService(mockEventoRepo, mockProfessorRepo, mockSalaRepo);
      const dataFutura = "2035-12-01T15:00:00.000Z";

      mockProfessorRepo.buscarPorId.mockResolvedValue(new Professor("prof1", "Turing", "alan@email.com"));
      mockSalaRepo.buscarPorId.mockResolvedValue(new Sala("sala2", "Sala Secundária", 20));
      mockEventoRepo.buscarPorHorarioESala.mockResolvedValue(null); // indica que a sala está disponível
      
      // Mas o professor já está ocupado em outro evento fictício nesse horário!
      mockEventoRepo.buscarPorHorarioEProfessor.mockResolvedValue(
        new Evento("ev1", "Aula de Cálculo", new Date(dataFutura), "prof1", "sala1")
      );

      await expect(
        service.agendar("Aula de Testes", dataFutura, "prof1", "sala2")
      ).rejects.toThrow("Este professor já está alocado em outra sala neste mesmo horário.");
    });

    test('Teste 7: Deve rejeitar agendamentos feitos com datas passadas', async () => {
      const service = new EventoService(mockEventoRepo, mockProfessorRepo, mockSalaRepo);
      const dataPassada = "2020-01-01T10:00:00.000Z";

      await expect(
        service.agendar("Aula Tempos Atrás", dataPassada, "prof1", "sala1")
      ).rejects.toThrow("Não é possível agendar eventos em datas passadas.");
    });

    test('Teste 8: Deve rejeitar títulos de eventos fora do intervalo de 5 a 100 caracteres', async () => {
      const service = new EventoService(mockEventoRepo, mockProfessorRepo, mockSalaRepo);
      const dataFutura = "2035-12-01T15:00:00.000Z";
      const tituloGigante = "A".repeat(101);

      // CONFIGURAÇÃO DOS MOCKS: Garante que o serviço passe pelas checagens iniciais de ID
      mockProfessorRepo.buscarPorId.mockResolvedValue(new Professor("prof1", "Alan Turing", "alan@email.com"));
      mockSalaRepo.buscarPorId.mockResolvedValue(new Sala("sala1", "Sala Principal", 30));

      // Agora a validação de tamanho vai estourar corretamente no Domínio:
      await expect(service.agendar("Aula", dataFutura, "prof1", "sala1")).rejects.toThrow(
        "Domínio: Título do evento muito curto."
      );
      await expect(service.agendar(tituloGigante, dataFutura, "prof1", "sala1")).rejects.toThrow(
        "O título do evento não pode passar de 100 caracteres."
      );
    });
  });
});