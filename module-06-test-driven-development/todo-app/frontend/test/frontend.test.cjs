const assert = require('assert');
const React = require('react');
const { cleanup, fireEvent, render, screen, waitFor } = require('@testing-library/react');

const loadApp = () => {
  delete require.cache[require.resolve('../src/App.jsx')];
  return require('../src/App.jsx').default;
};

describe('todo frontend', () => {
  beforeEach(() => {
    global.__TODO_APP_API_BASE__ = 'http://test.local';
    global.fetch = async () => ({
      ok: true,
      json: async () => []
    });
  });

  afterEach(() => {
    cleanup();
    delete global.fetch;
    delete global.__TODO_APP_API_BASE__;
  });

  it('loads and renders saved tasks from the backend', async () => {
    const App = loadApp();
    global.fetch = async () => ({
      ok: true,
      json: async () => [
        {
          id: '1',
          title: 'Write tests',
          due: '2026-04-18',
          notes: 'Cover the happy path',
          completed: false,
          createdAt: '2026-04-16T08:30:00.000Z'
        }
      ]
    });

    render(React.createElement(App));

    assert.ok(await screen.findByText('Write tests'));
    assert.ok(screen.getByText(/1 item\(s\)/i));
    assert.ok(screen.getByText(/Cover the happy path/i));
  });

  it('submits a new task and clears the form on success', async () => {
    const App = loadApp();
    const calls = [];
    global.fetch = async (url, options = {}) => {
      calls.push({ url, options });

      if (!options.method) {
        return { ok: true, json: async () => [] };
      }

      return {
        ok: true,
        json: async () => ({
          id: '2',
          title: 'Buy groceries',
          due: '2026-04-20',
          notes: 'Milk and fruit',
          completed: false,
          createdAt: '2026-04-16T09:00:00.000Z'
        })
      };
    };

    render(React.createElement(App));

    await screen.findByText(/no tasks yet\. submit one above\./i);

    fireEvent.change(screen.getByLabelText(/task title/i), {
      target: { value: 'Buy groceries' }
    });
    fireEvent.change(screen.getByLabelText(/optional due date/i), {
      target: { value: '2026-04-20' }
    });
    fireEvent.change(screen.getByLabelText(/notes\/details/i), {
      target: { value: 'Milk and fruit' }
    });
    fireEvent.submit(screen.getByRole('button', { name: /save task to backend/i }).closest('form'));

    assert.ok(await screen.findByText('Task saved to the backend.'));
    assert.ok(screen.getByText('Buy groceries'));
    assert.strictEqual(screen.getByLabelText(/task title/i).value, '');
    assert.strictEqual(screen.getByLabelText(/optional due date/i).value, '');
    assert.strictEqual(screen.getByLabelText(/notes\/details/i).value, '');
    assert.strictEqual(calls[1].url, 'http://test.local/tasks');
    assert.strictEqual(calls[1].options.method, 'POST');
    assert.deepStrictEqual(JSON.parse(calls[1].options.body), {
      title: 'Buy groceries',
      due: '2026-04-20',
      notes: 'Milk and fruit'
    });
  });

  it('shows backend validation errors when saving fails', async () => {
    const App = loadApp();
    global.fetch = async (url, options = {}) => {
      if (!options.method) {
        return { ok: true, json: async () => [] };
      }

      return {
        ok: false,
        statusText: 'Bad Request',
        json: async () => ({ error: 'Task title is required.' })
      };
    };

    render(React.createElement(App));

    await screen.findByText(/no tasks yet\. submit one above\./i);

    fireEvent.change(screen.getByLabelText(/task title/i), {
      target: { value: '   ' }
    });
    fireEvent.submit(screen.getByRole('button', { name: /save task to backend/i }).closest('form'));

    assert.ok(await screen.findByText('Task title is required.'));
  });

  it('toggles completion for an existing task', async () => {
    const App = loadApp();
    const initialTask = {
      id: '3',
      title: 'Review PR',
      due: null,
      notes: '',
      completed: false,
      createdAt: '2026-04-16T10:15:00.000Z'
    };

    global.fetch = async (url, options = {}) => {
      if (!options.method) {
        return { ok: true, json: async () => [initialTask] };
      }

      return {
        ok: true,
        json: async () => ({ ...initialTask, completed: true })
      };
    };

    render(React.createElement(App));

    fireEvent.click(await screen.findByRole('button', { name: /mark complete/i }));

    await waitFor(() => {
      assert.ok(screen.getByRole('button', { name: /mark undone/i }));
    });
  });
});
