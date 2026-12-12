const os = require('os');
const path = require('path');
process.env.DATA_FILE = path.join(os.tmpdir(), `valpor-test-api-${process.pid}.json`);
delete process.env.API_TOKEN;
const request = require('supertest');
const app = require('../../server');

describe('validação e simulação pura', () => {
  it('rejeita consumo com quantidade negativa ou ausente', async () => {
    const neg = await request(app).post('/api/consumo').send({ silo_id: 1, quantidade_kg: -5 });
    expect(neg.statusCode).toBe(400);
    const sem = await request(app).post('/api/consumo').send({ silo_id: 1 });
    expect(sem.statusCode).toBe(400);
  });

  it('rejeita recarga com quantidade inválida', async () => {
    const res = await request(app).post('/api/recarga').send({ silo_id: 1, quantidade_kg: 'abc' });
    expect(res.statusCode).toBe(400);
  });

  it('simular-dia não altera os dados (dashboard igual antes/depois)', async () => {
    const antes = await request(app).get('/api/dashboard');
    const sim = await request(app).post('/api/simular-dia').send({});
    expect(sim.statusCode).toBe(200);
    expect(sim.body).toMatchObject({ simulacao: true, aplicado: false });
    const depois = await request(app).get('/api/dashboard');
    expect(depois.body.data.totais).toEqual(antes.body.data.totais);
  });
});
