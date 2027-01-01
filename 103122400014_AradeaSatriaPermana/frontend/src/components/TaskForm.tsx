import { useState, type FormEvent } from 'react';
import type { CreateTaskInput, Priority } from '../types/task';

interface TaskFormProps {
  onSubmit: (data: CreateTaskInput) => Promise<void>;
}

export function TaskForm({ onSubmit }: TaskFormProps) {
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState('');
  const [priority, setPriority] = useState<Priority>('medium');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (!title.trim()) {
      setFormError('Judul task tidak boleh kosong.');
      return;
    }

    setSubmitting(true);
    setFormError(null);
    try {
      const payload: CreateTaskInput = {
        title: title.trim(),
        priority,
      };
      if (description.trim()) {
        payload.description = description.trim();
      }
      if (dueDate) {
        payload.dueDate = new Date(`${dueDate}T00:00:00.000Z`).toISOString();
      }

      await onSubmit(payload);
      setTitle('');
      setDescription('');
      setDueDate('');
      setPriority('medium');
    } catch (err) {
      setFormError(
        err instanceof Error ? err.message : 'Gagal menambahkan task.',
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form className="card form-card" onSubmit={handleSubmit}>
      <h2>Tambah Task Baru</h2>
      {formError && (
        <p className="alert error" role="alert">
          {formError}
        </p>
      )}
      <div className="field">
        <label htmlFor="title">Judul Task *</label>
        <input
          id="title"
          type="text"
          placeholder="Contoh: Integrasi Prisma dengan PostgreSQL"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          maxLength={200}
          required
        />
      </div>

      <div className="field">
        <label htmlFor="description">Deskripsi</label>
        <textarea
          id="description"
          rows={3}
          placeholder="Detail tugas (opsional)"
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          maxLength={2000}
        />
      </div>

      <div className="row-fields">
        <div className="field">
          <label htmlFor="dueDate">Tenggat Waktu</label>
          <input
            id="dueDate"
            type="date"
            value={dueDate}
            onChange={(e) => setDueDate(e.target.value)}
          />
        </div>

        <div className="field">
          <label htmlFor="priority">Prioritas</label>
          <select
            id="priority"
            value={priority}
            onChange={(e) => setPriority(e.target.value as Priority)}
          >
            <option value="low">Low</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
        </div>
      </div>

      <button type="submit" className="btn-primary" disabled={submitting}>
        {submitting ? 'Menyimpan...' : 'Tambah Task'}
      </button>
    </form>
  );
}
