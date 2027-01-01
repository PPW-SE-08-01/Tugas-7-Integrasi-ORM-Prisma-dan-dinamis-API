export type Priority = 'low' | 'medium' | 'high';

export class Task {
  id: string;
  title: string;
  description: string | null;
  dueDate: Date | null;
  priority: Priority;
  done: boolean;
  createdAt: Date;
  updatedAt: Date;
}
