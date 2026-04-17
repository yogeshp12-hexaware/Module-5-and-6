const assert = require('assert');
const request = require('supertest');
const { app, resetTasks } = require('../src/index');

describe('todo backend', () => {
  beforeEach(() => {
    resetTasks();
  });

  it('returns an empty task list by default', async () => {
    const response = await request(app).get('/tasks');

    assert.strictEqual(response.status, 200);
    assert.deepStrictEqual(response.body, []);
  });

  it('rejects creating a task without a title', async () => {
    const response = await request(app).post('/tasks').send({ notes: 'Missing title' });

    assert.strictEqual(response.status, 400);
    assert.deepStrictEqual(response.body, { error: 'Task title is required.' });
  });

  it('creates a task and normalizes text fields', async () => {
    const response = await request(app)
      .post('/tasks')
      .send({ title: '  Buy milk  ', due: '2026-04-20', notes: '  2 liters  ' });

    assert.strictEqual(response.status, 201);
    assert.match(response.body.id, /^[0-9a-f-]{36}$/i);
    assert.strictEqual(response.body.title, 'Buy milk');
    assert.strictEqual(response.body.notes, '2 liters');
    assert.strictEqual(response.body.due, '2026-04-20');
    assert.strictEqual(response.body.completed, false);
    assert.ok(Date.parse(response.body.createdAt));
  });

  it('toggles a task completion state', async () => {
    const created = await request(app).post('/tasks').send({ title: 'Finish homework' });

    const response = await request(app).patch(`/tasks/${created.body.id}/complete`);

    assert.strictEqual(response.status, 200);
    assert.strictEqual(response.body.completed, true);
  });

  it('returns 404 when toggling an unknown task', async () => {
    const response = await request(app).patch('/tasks/missing-task/complete');

    assert.strictEqual(response.status, 404);
    assert.deepStrictEqual(response.body, { error: 'Task not found.' });
  });
});
