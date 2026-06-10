import request from 'supertest';
import { db } from '../../src/database/db.js';

const API_URL = 'http://localhost:3000';

describe('Testes E2E - Rota de Eventos (Integração Total)', () => {

  beforeEach(async () => {
    await db.query('DELETE FROM eventos;');
    await db.query('DELETE FROM professores;');
    await db.query('DELETE FROM salas;');
  });

  afterAll(async () => {
    await db.query('DELETE FROM eventos;');
    await db.query('DELETE FROM professores;');
    await db.query('DELETE FROM salas;');
    await db.end();
  });

  test('Fluxo Completo: Deve criar dependências, agendar, editar e cancelar o evento', async () => {
    const profRes = await request(API_URL).post('/api/professores').send({ nome: "Ada Lovelace", email: "ada@escola.com" });
    const salaRes = await request(API_URL).post('/api/salas').send({ nome: "Sala de IA", capacidade: 35 });
    
    const professorId = profRes.body.id;
    const salaId = salaRes.body.id;
    const dataFutura = "2036-05-15T14:00:00.000Z";

    const payloadEvento = {
      titulo: "Workshop de Algoritmos",
      dataHora: dataFutura,
      professorId: professorId,
      salaId: salaId
    };

    const eventoRes = await request(API_URL).post('/api/eventos').send(payloadEvento);
    expect(eventoRes.status).toBe(201);
    expect(eventoRes.body).toHaveProperty('id');
    const eventoId = eventoRes.body.id;

    const payloadEdicao = {
        titulo: "Workshop de Algoritmos Avançados",
        dataHora: dataFutura,
        professorId: professorId,
        salaId: salaId
    };

    const editarRes = await request(API_URL).put(`/api/eventos/${eventoId}`).send(payloadEdicao);
    expect(editarRes.status).toBe(200);
    expect(editarRes.body.titulo).toBe("Workshop de Algoritmos Avançados");

    const removerRes = await request(API_URL).delete(`/api/eventos/${eventoId}`);
    expect(removerRes.status).toBe(204);
  });

  test('Deve rejeitar agendamento se houver choque de horário na mesma sala', async () => {
    const prof1 = await request(API_URL).post('/api/professores').send({ nome: "Prof Um", email: "um@escola.com" });
    const prof2 = await request(API_URL).post('/api/professores').send({ nome: "Prof Dois", email: "dois@escola.com" });
    const sala = await request(API_URL).post('/api/salas').send({ nome: "Mini Auditório", capacidade: 50 });

    const dataChoque = "2036-06-20T10:00:00.000Z";

    await request(API_URL).post('/api/eventos').send({
      titulo: "Aula do Professor Um",
      dataHora: dataChoque,
      professorId: prof1.body.id,
      salaId: sala.body.id
    });

    const respostaConflito = await request(API_URL).post('/api/eventos').send({
      titulo: "Aula do Professor Dois",
      dataHora: dataChoque,
      professorId: prof2.body.id,
      salaId: sala.body.id
    });

    expect(respostaConflito.status).toBe(400);
    expect(respostaConflito.body.erro).toBe("Esta sala já está ocupada neste horário.");
  });
});