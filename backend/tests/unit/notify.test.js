const os = require('os');
const path = require('path');
process.env.DATA_FILE = path.join(os.tmpdir(), `valpor-test-notify-${process.pid}.json`);
delete process.env.API_TOKEN;
const request = require('supertest');
const app = require('../../server');

describe('POST /api/notify/test', () => {
  it('fica desativado (503) sem API_TOKEN configurado', async () => {
    const res = await request(app).post('/api/notify/test').send({ channel: 'email' });
    expect(res.statusCode).toBe(503);
    expect(res.body).toHaveProperty('success', false);
  });
});
