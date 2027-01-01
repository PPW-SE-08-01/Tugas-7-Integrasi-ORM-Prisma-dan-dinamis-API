import { useCallback, useEffect, useState } from 'react';
import { TaskForm } from './components/TaskForm';
import { TaskItem } from './components/TaskItem';
import { ApiError, taskApi } from './lib/api';
import type { CreateTaskInput, Priority, Task } from './types/task';

type StatusFilter = 'all' | 'active' | 'done';

export default function App() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('all');
  const [priorityFilter, setPriorityFilter] = useState<Priority | 'all'>('all');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await taskApi.findAll();
      setTasks(data);
    } catch (err) {
      setError(
        err instanceof ApiError
          ? err.message
          : 'Gagal terhubung ke backend (http://localhost:3001). Pastikan server NestJS dan PostgreSQL berjalan.',
      );
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadTasks();
  }, [loadTasks]);

  const handleCreate = async (input: CreateTaskInput) => {
    const created = await taskApi.create(input);
    setTasks((prev) => [created, ...prev]);
  };

  const handleToggle = async (task: Task) => {
    setBusyId(task.id);
    setError(null);
    try {
      const updated = await taskApi.update(task.id, { done: !task.done });
      setTasks((prev) => prev.map((t) => (t.id === updated.id ? updated : t)));
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Gagal memperbarui status task.',
      );
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (id: string) => {
    setBusyId(id);
    setError(null);
    try {
      await taskApi.remove(id);
      setTasks((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Gagal menghapus task.');
    } finally {
      setBusyId(null);
    }
  };

  const filteredTasks = tasks.filter((task) => {
    if (statusFilter === 'active' && task.done) return false;
    if (statusFilter === 'done' && !task.done) return false;
    if (priorityFilter !== 'all' && task.priority !== priorityFilter) {
      return false;
    }
    return true;
  });

  const doneCount = tasks.filter((t) => t.done).length;

  return (
    <div className="page">
      <header className="topbar">
        <div>
          <span className="eyebrow">MODUL 10 • NESTJS + PRISMA + POSTGRESQL</span>
          <h1>Task Manager</h1>
        </div>
        <div className="stats">
          <div className="stat-pill">
            <span>Total</span>
            <strong>{tasks.length}</strong>
          </div>
          <div className="stat-pill">
            <span>Selesai</span>
            <strong>{doneCount}</strong>
          </div>
          <div className="stat-pill">
            <span>Aktif</span>
            <strong>{tasks.length - doneCount}</strong>
          </div>
        </div>
      </header>

      <main className="layout">
        <aside>
          <TaskForm onSubmit={handleCreate} />
        </aside>

        <section className="list-section">
          <div className="toolbar">
            <div className="filter-group" role="tablist" aria-label="Filter status">
              {(['all', 'active', 'done'] as const).map((status) => (
                <button
                  key={status}
                  type="button"
                  className={`chip ${statusFilter === status ? 'active' : ''}`}
                  onClick={() => setStatusFilter(status)}
                >
                  {status === 'all'
                    ? 'Semua'
                    : status === 'active'
                      ? 'Aktif'
                      : 'Selesai'}
                </button>
              ))}
            </div>

            <select
              aria-label="Filter prioritas"
              className="filter-select"
              value={priorityFilter}
              onChange={(e) =>
                setPriorityFilter(e.target.value as Priority | 'all')
              }
            >
              <option value="all">Semua Prioritas</option>
              <option value="high">High</option>
              <option value="medium">Medium</option>
              <option value="low">Low</option>
            </select>
          </div>

          {error && (
            <div className="alert error" role="alert">
              <span>{error}</span>
              <button
                type="button"
                className="btn-retry"
                onClick={() => void loadTasks()}
              >
                Coba Lagi
              </button>
            </div>
          )}

          {loading ? (
            <div className="card empty-state">Memuat daftar task...</div>
          ) : filteredTasks.length === 0 ? (
            <div className="card empty-state">
              {tasks.length === 0
                ? 'Belum ada task tersimpan di PostgreSQL. Tambahkan task pertama Anda!'
                : 'Tidak ada task yang sesuai dengan filter.'}
            </div>
          ) : (
            <div className="task-list">
              {filteredTasks.map((task) => (
                <TaskItem
                  key={task.id}
                  task={task}
                  busy={busyId === task.id}
                  onToggle={handleToggle}
                  onDelete={handleDelete}
                />
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
