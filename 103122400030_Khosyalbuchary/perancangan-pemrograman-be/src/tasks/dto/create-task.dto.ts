import { IsBoolean, IsIn, IsOptional, IsString, IsNotEmpty } from 'class-validator';
import type { TaskPriority } from '../entities/task.entity';

export class CreateTaskDto {
  @IsString()
  @IsNotEmpty()
  title: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  dueDate?: string;

  @IsIn(['low', 'medium', 'high'])
  @IsOptional()
  priority?: TaskPriority;

  @IsBoolean()
  @IsOptional()
  done?: boolean;
}
