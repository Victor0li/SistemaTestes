import { Sala } from '../../src/domain/entities/Sala.js';
import { Evento } from '../../src/domain/entities/Evento.js';

describe('Testes de Unidade - Entidades de Domínio (Regras de Negócio Puras)', () => {

  // Casos de teste para a entidade Sala
  describe('Entidade de Domínio: Sala', () => {
    
    test('Deve instanciar uma sala com sucesso quando os dados forem válidos', () => {
      // cria uma sala válida
      const sala = new Sala("sala-101", "Laboratório de Química", 35);
      
      // verifica os valores atribuídos
      expect(sala.id).toBe("sala-101");
      expect(sala.nome).toBe("Laboratório de Química");
      expect(sala.capacidade).toBe(35);
    });

    test('Deve lançar erro de domínio se a capacidade for menor que 2 alunos', () => {
      // espera erro quando a capacidade é insuficiente
      expect(() => {
        new Sala("sala-102", "Sala de Mentoria", 1);
      }).toThrow("Domínio: Capacidade da sala fora dos limites institucionais (2 a 200).");
    });

    test('Deve lançar erro de domínio se a capacidade for maior que 200 alunos', () => {
      expect(() => {
        new Sala("sala-103", "Auditório Master", 201);
      }).toThrow("Domínio: Capacidade da sala fora dos limites institucionais (2 a 200).");
    });

    test('Deve lançar erro de domínio se o nome da sala for enviado em branco', () => {
      expect(() => {
        new Sala("sala-104", "    ", 50);
      }).toThrow("Domínio: O nome da sala é obrigatório.");
    });
  });

  // Casos de teste para a entidade Evento
  describe('Entidade de Domínio: Evento', () => {

    test('Deve lançar erro de domínio se o título do evento tiver menos de 5 caracteres', () => {
      const dataValida = new Date("2035-10-10T14:00:00.000Z");
      
      expect(() => {
        new Evento("ev-01", "Aula", dataValida, "prof-1", "sala-1");
      }).toThrow("Domínio: Título do evento muito curto.");
    });

    test('Deve retornar TRUE ao detectar que dois eventos possuem choque no mesmo horário', () => {
      const horarioConflitante = new Date("2035-05-20T19:00:00.000Z");
      
      // cria dois eventos no mesmo horário para testar o conflito
      const eventoExistente = new Evento("ev-01", "Aula de Algoritmos", horarioConflitante, "prof-1", "sala-1");
      const novoEventoTentativa = new Evento("ev-02", "Palestra de IA", horarioConflitante, "prof-2", "sala-1");

      // verifica se o conflito é detectado
      const houveraConflito = eventoExistente.conflitaHorarioCom(novoEventoTentativa);
      
      expect(houveraConflito).toBe(true);
    });

    test('Deve retornar FALSE ao avaliar eventos que acontecem em horários distintos', () => {
      const horarioA = new Date("2035-05-20T19:00:00.000Z");
      const horarioB = new Date("2035-05-20T21:00:00.000Z"); // duas horas depois
      
      // cria dois eventos em horários diferentes
      const eventoPrimeiroHorario = new Evento("ev-01", "Aula de Algoritmos", horarioA, "prof-1", "sala-1");
      const eventoSegundoHorario = new Evento("ev-02", "Palestra de IA", horarioB, "prof-2", "sala-1");

      const houveraConflito = eventoPrimeiroHorario.conflitaHorarioCom(eventoSegundoHorario);
      
      expect(houveraConflito).toBe(false);
    });
  });
});