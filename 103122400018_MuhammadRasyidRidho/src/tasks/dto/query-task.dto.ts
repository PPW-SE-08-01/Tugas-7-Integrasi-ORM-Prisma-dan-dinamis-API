// Watermark: NIM: 103122400018 | Nama: Muhammad Rasyid Ridho
import { Transform } from 'class-transformer';
import { IsBoolean, IsIn, IsOptional, IsString } from 'class-validator';
import { Priority } from '@prisma/client';

export class QueryTaskDto {
  @IsOptional()
  @IsString()
  search?: string;

  @IsOptional()
  @IsIn(['low', 'medium', 'high'])
  priority?: Priority;

  @IsOptional()
  @Transform(({ value }) => {
    if (value === 'true') return true;
    if (value === 'false') return false;
    return value;
  })
  @IsBoolean()
  done?: boolean;

  @IsOptional()
  @IsIn(['createdAt', 'dueDate', 'title', 'priority'])
  sortBy?: 'createdAt' | 'dueDate' | 'title' | 'priority';

  @IsOptional()
  @IsIn(['asc', 'desc'])
  order?: 'asc' | 'desc';
}
