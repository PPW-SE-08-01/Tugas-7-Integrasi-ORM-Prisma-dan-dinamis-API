import { useEffect, useState } from 'react';
import { createTask, deleteTask, fetchTasks, updateTask } from './api.js';

const PRIORITY_LABEL = {
  low: 'Rendah',
  medium: 'Sedang',
  high: 'Tinggi',
};

const EMPTY_FORM = {
  title: '',
  description: '',
  dueDate: '',
  priority: 'medium',
};

function formatDueDate(value) {
  if (!value) return null;
  const date = new Date(`${value}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export default function App() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [form, setForm] = useState(EMPTY_FORM);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    let active = true;

    fetchTasks()
      .then((data) => {
        if (active) setTasks(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;
    setForm((prev) => ({ ...prev, [name]: value }));
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setError('');

    const title = form.title.trim();
    if (!title) {
      setError('Nama tugas tugas wajib diisi.');
      return;
    }

    const payload = { title, priority: form.priority };
    if (form.description.trim()) payload.description = form.description.trim();
    if (form.dueDate) payload.dueDate = form.dueDate;

    setSubmitting(true);
    try {
      const created = await createTask(payload);
      setTasks((prev) => [created, ...prev]);
      setForm(EMPTY_FORM);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleToggle(task) {
    setError('');
    try {
      const updated = await updateTask(task.id, { done: !task.done });
      setTasks((prev) => prev.map((item) => (item.id === updated.id ? updated : item)));
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleDelete(task) {
    setError('');
    try {
      await deleteTask(task.id);
      setTasks((prev) => prev.filter((item) => item.id !== task.id));
    } catch (err) {
      setError(err.message);
    }
  }

  const remaining = tasks.filter((task) => !task.done).length;

  return (
    <main className="app">
      <header className="app__header">
        <h1>RuangTugas</h1>
        <p className="app__subtitle">
          {tasks.length === 0
            ? 'Belum ada tugas.'
            : `${tasks.length} tugas, ${remaining} belum selesai.`}
        </p>
      </header>

      <form className="card form" onSubmit={handleSubmit} noValidate>
        <div className="form__row">
          <label className="field field--grow">
            <span>Nama tugas</span>
            <input
              name="title"
              value={form.title}
              onChange={handleChange}
              maxLength={200}
              placeholder="Contoh: Menyelesaikan praktikum web"
            />
          </label>

          <label className="field">
            <span>Prioritas</span>
            <select name="priority" value={form.priority} onChange={handleChange}>
              <option value="low">Rendah</option>
              <option value="medium">Sedang</option>
              <option value="high">Tinggi</option>
            </select>
          </label>

          <label className="field">
            <span>Tenggat</span>
            <input type="date" name="dueDate" value={form.dueDate} onChange={handleChange} />
          </label>
        </div>

        <label className="field">
          <span>Deskripsi (opsional)</span>
          <textarea
            name="description"
            value={form.description}
            onChange={handleChange}
            maxLength={2000}
            rows={2}
            placeholder="Catatan singkat tugas"
          />
        </label>

        <div className="form__actions">
          <button type="submit" className="button" disabled={submitting}>
            {submitting ? 'Menyimpan...' : 'Simpan Tugas'}
          </button>
        </div>
      </form>

      {error ? (
        <p className="alert" role="alert">
          {error}
        </p>
      ) : null}

      {loading ? (
        <p className="hint">Memuat daftar tugas...</p>
      ) : tasks.length === 0 ? (
        <p className="hint">Daftar tugas masih kosong. Tambahkan tugas pertama di atas.</p>
      ) : (
        <ul className="task-list">
          {tasks.map((task) => (
            <li key={task.id} className={task.done ? 'task task--done' : 'task'}>
              <label className="task__check">
                <input type="checkbox" checked={task.done} onChange={() => handleToggle(task)} />
                <span className="sr-only">Tandai selesai</span>
              </label>

              <div className="task__body">
                <p className="task__title">{task.title}</p>
                {task.description ? <p className="task__description">{task.description}</p> : null}
                <div className="task__meta">
                  <span className={`badge badge--${task.priority}`}>
                    {PRIORITY_LABEL[task.priority] ?? task.priority}
                  </span>
                  {task.dueDate ? <span>Tenggat {formatDueDate(task.dueDate)}</span> : null}
                </div>
              </div>

              <button
                type="button"
                className="button button--danger"
                onClick={() => handleDelete(task)}
              >
                Hapus
              </button>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}
