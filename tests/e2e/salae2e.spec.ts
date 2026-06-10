import request from 'supertest';
import { db } from '../../src/database/db.js';

const API_URL = 'http://localhost:3000';

describe('Testes E2E - Rota de Salas', () => {

  beforeEach(async () => {
    await db.query('DELETE FROM eventos;');
    await db.query('DELETE FROM salas;');
  });

  afterAll(async () => {
    await db.query('DELETE FROM eventos;');
    await db.query('DELETE FROM salas;');
    await db.end();
  });

  test('Deve criar, listar, alterar e excluir uma sala no Postgres', async () => {
    const payloadCadastro = { nome: "Laboratório 10", capacidade: 40 };
    const cadastrarRes = await request(API_URL).post('/api/salas').send(payloadCadastro);
    
    expect(cadastrarRes.status).toBe(201);
    expect(cadastrarRes.body).toHaveProperty('id');
    const salaId = cadastrarRes.body.id;

    const listarRes = await request(API_URL).get('/api/salas');
    expect(listarRes.status).toBe(200);
    expect(listarRes.body.length).toBe(1);

    const payloadEdicao = { nome: "Laboratório de Redes", capacidade: 50 };
    const editarRes = await request(API_URL).put(`/api/salas/${salaId}`).send(payloadEdicao);
    expect(editarRes.status).toBe(200);
    expect(editarRes.body.nome).toBe("Laboratório de Redes");

    const removerRes = await request(API_URL).delete(`/api/salas/${salaId}`);
    expect(removerRes.status).toBe(204);
  });

  test('Deve bloquear com erro 400 capacidades fora das regras de negócio', async () => {
    const payloadInvalido = { nome: "Auditório Master", capacidad: 500 };
    const resposta = await request(API_URL).post('/api/salas').send(payloadInvalido);
    
    expect(resposta.status).toBe(400);
  });
});