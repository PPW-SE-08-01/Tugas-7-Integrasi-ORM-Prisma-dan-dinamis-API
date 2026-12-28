export type TaskPriority = 'low' | 'medium' | 'high';

export class Task {
  id: number;
  title: string;
  description?: string;
  dueDate?: string;
  priority: TaskPriority;
  done: boolean;
  createdAt: Date;
  updatedAt: Date;
}