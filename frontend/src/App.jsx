import { useState, useEffect, useMemo } from 'react';

const API_URL = '/api/todos';

export default function App() {
  const [todos, setTodos] = useState([]);
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [filter, setFilter] = useState('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadTodos();
  }, []);

  async function loadTodos() {
    try {
      setLoading(true);
      const res = await fetch(API_URL);
      if (!res.ok) throw new Error(`Failed to load todos (${res.status})`);
      const data = await res.json();
      setTodos(data);
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function addTodo(e) {
    e.preventDefault();
    if (!title.trim()) return;
    setSubmitting(true);
    try {
      const res = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          title: title.trim(),
          description: description.trim() || null,
          completed: false,
        }),
      });
      if (!res.ok) throw new Error('Failed to add todo');
      const created = await res.json();
      setTodos((prev) => [created, ...prev]);
      setTitle('');
      setDescription('');
      setError(null);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function toggleTodo(todo) {
    // optimistic update
    const updated = { ...todo, completed: !todo.completed };
    setTodos((prev) => prev.map((t) => (t.id === todo.id ? updated : t)));
    try {
      const res = await fetch(`${API_URL}/${todo.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(updated),
      });
      if (!res.ok) throw new Error('Failed to update todo');
      const saved = await res.json();
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? saved : t)));
    } catch (err) {
      setError(err.message);
      setTodos((prev) => prev.map((t) => (t.id === todo.id ? todo : t)));
    }
  }

  async function deleteTodo(id) {
    const previous = todos;
    setTodos((prev) => prev.filter((t) => t.id !== id));
    try {
      const res = await fetch(`${API_URL}/${id}`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to delete todo');
    } catch (err) {
      setError(err.message);
      setTodos(previous);
    }
  }

  async function clearCompleted() {
    const previous = todos;
    setTodos((prev) => prev.filter((t) => !t.completed));
    try {
      const res = await fetch(`${API_URL}/completed`, { method: 'DELETE' });
      if (!res.ok) throw new Error('Failed to clear completed');
    } catch (err) {
      setError(err.message);
      setTodos(previous);
    }
  }

  const filteredTodos = useMemo(() => {
    if (filter === 'active') return todos.filter((t) => !t.completed);
    if (filter === 'completed') return todos.filter((t) => t.completed);
    return todos;
  }, [todos, filter]);

  const stats = useMemo(
    () => ({
      total: todos.length,
      active: todos.filter((t) => !t.completed).length,
      completed: todos.filter((t) => t.completed).length,
    }),
    [todos]
  );

  return (
    <div className="page">
      <div className="container">
        <header className="header">
          <h1>Todo Tracker</h1>
          <p className="subtitle">Stay organized. Get things done.</p>
        </header>

        <form onSubmit={addTodo} className="add-form">
          <input
            type="text"
            placeholder="What needs to be done?"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            className="input title-input"
            maxLength={255}
          />
          <input
            type="text"
            placeholder="Description (optional)"
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="input description-input"
            maxLength={2000}
          />
          <button
            type="submit"
            className="btn btn-primary"
            disabled={!title.trim() || submitting}
          >
            {submitting ? 'Adding…' : 'Add Todo'}
          </button>
        </form>

        {error && (
          <div className="error">
            <span>{error}</span>
            <button onClick={() => setError(null)} aria-label="Dismiss">×</button>
          </div>
        )}

        <div className="stats">
          <div><strong>{stats.total}</strong><span>Total</span></div>
          <div><strong>{stats.active}</strong><span>Active</span></div>
          <div><strong>{stats.completed}</strong><span>Done</span></div>
        </div>

        <div className="toolbar">
          <div className="filters">
            {['all', 'active', 'completed'].map((f) => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={filter === f ? 'filter active' : 'filter'}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
          {stats.completed > 0 && (
            <button onClick={clearCompleted} className="clear-completed">
              Clear completed
            </button>
          )}
        </div>

        {loading ? (
          <div className="empty">Loading…</div>
        ) : filteredTodos.length === 0 ? (
          <div className="empty">
            {filter === 'all'
              ? 'No todos yet. Add your first one above!'
              : `No ${filter} todos.`}
          </div>
        ) : (
          <ul className="todo-list">
            {filteredTodos.map((todo) => (
              <li
                key={todo.id}
                className={todo.completed ? 'todo-item completed' : 'todo-item'}
              >
                <input
                  type="checkbox"
                  checked={todo.completed}
                  onChange={() => toggleTodo(todo)}
                  aria-label={`Mark ${todo.title} as ${todo.completed ? 'incomplete' : 'complete'}`}
                />
                <div className="todo-content">
                  <div className="todo-title">{todo.title}</div>
                  {todo.description && (
                    <div className="todo-description">{todo.description}</div>
                  )}
                </div>
                <button
                  onClick={() => deleteTodo(todo.id)}
                  className="delete-btn"
                  aria-label="Delete todo"
                >
                  ×
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
