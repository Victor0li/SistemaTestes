import request from 'supertest';
import { db } from '../../src/database/db.js';

const API_URL = 'http://localhost:3000';

describe('Testes E2E - Rota de Professores', () => {

  beforeEach(async () => {
    await db.query('DELETE FROM eventos;');
    await db.query('DELETE FROM professores;');
  });

  afterAll(async () => {
    await db.query('DELETE FROM eventos;');
    await db.query('DELETE FROM professores;');
    await db.end();
  });

  test('Deve cadastrar, listar, editar e remover um professor no banco de dados real', async () => {
    const payloadCadastro = { nome: "Alan Turing", email: "turing@escola.com" };
    const cadastrarRes = await request(API_URL).post('/api/professores').send(payloadCadastro);
    
    expect(cadastrarRes.status).toBe(201);
    expect(cadastrarRes.body).toHaveProperty('id');
    const professorId = cadastrarRes.body.id;

    const listarRes = await request(API_URL).get('/api/professores');
    expect(listarRes.status).toBe(200);
    expect(listarRes.body.length).toBe(1);
    expect(listarRes.body[0].nome).toBe("Alan Turing");

    const payloadEdicao = { nome: "Alan Mathison Turing", email: "turing.novo@escola.com" };
    const editarRes = await request(API_URL).put(`/api/professores/${professorId}`).send(payloadEdicao);
    expect(editarRes.status).toBe(200);
    expect(editarRes.body.nome).toBe("Alan Mathison Turing");

    const removerRes = await request(API_URL).delete(`/api/professores/${professorId}`);
    expect(removerRes.status).toBe(204);

    const listarFinalRes = await request(API_URL).get('/api/professores');
    expect(listarFinalRes.body.length).toBe(0);
  });

  test('Deve retornar erro 400 ao tentar cadastrar professor com e-mail duplicado', async () => {
    const payload = { nome: "Grace Hopper", email: "grace@escola.com" };
    await request(API_URL).post('/api/professores').send(payload);
    
    const respostaDuplicada = await request(API_URL).post('/api/professores').send(payload);
    expect(respostaDuplicada.status).toBe(400);
    expect(respostaDuplicada.body.erro).toBe("Este e-mail já está cadastrado.");
  });
});