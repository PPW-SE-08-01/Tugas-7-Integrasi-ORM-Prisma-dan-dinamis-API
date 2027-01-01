import type { Task } from '../types/task';

interface TaskItemProps {
  task: Task;
  busy: boolean;
  onToggle: (task: Task) => void;
  onDelete: (id: string) => void;
}

const priorityLabel: Record<Task['priority'], string> = {
  low: 'Low',
  medium: 'Medium',
  high: 'High',
};

function formatDate(iso: string | null): string | null {
  if (!iso) return null;
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return null;
  return date.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
}

export function TaskItem({ task, busy, onToggle, onDelete }: TaskItemProps) {
  const formattedDue = formatDate(task.dueDate);

  return (
    <article className={`task-item ${task.done ? 'is-done' : ''}`}>
      <div className="task-main">
        <label className="checkbox-wrap" aria-label={`Tandai ${task.title}`}>
          <input
            type="checkbox"
            checked={task.done}
            disabled={busy}
            onChange={() => onToggle(task)}
          />
          <span className="checkmark" />
        </label>

        <div className="task-body">
          <div className="task-header">
            <h3 className="task-title">{task.title}</h3>
            <span className={`badge priority-${task.priority}`}>
              {priorityLabel[task.priority]}
            </span>
          </div>
          {task.description && (
            <p className="task-desc">{task.description}</p>
          )}
          <div className="task-meta">
            {formattedDue && <span>Deadline: {formattedDue}</span>}
            <span>
              Dibuat: {formatDate(task.createdAt) ?? task.createdAt}
            </span>
          </div>
        </div>
      </div>

      <button
        type="button"
        className="btn-danger"
        disabled={busy}
        onClick={() => onDelete(task.id)}
      >
        Hapus
      </button>
    </article>
  );
}
