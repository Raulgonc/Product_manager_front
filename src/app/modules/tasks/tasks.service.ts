// Service do módulo Tasks — conecta com GET/POST/PATCH/DELETE /tasks
import { Injectable, inject } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

export interface Task {
  id: string;
  title: string;
  description?: string;
  status: 'TODO' | 'IN_PROGRESS' | 'REVIEW' | 'DONE';
  priority: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  deadline?: string;
  projectId?: string;   // usado no payload de criação/edição
  assigneeId?: string;  // usado no payload de criação/edição
  project?: { id: string; name: string };
  assignee?: { id: number; name: string };
}

@Injectable({ providedIn: 'root' })
export class TasksService {
  private api = inject(ApiService);

  getAll()             { return this.api.get<Task[]>('/tasks'); }
  getById(id: string)  { return this.api.get<Task>(`/tasks/${id}`); }
  create(data: Partial<Task>) { return this.api.post<Task>('/tasks', data); }
  update(id: string, data: Partial<Task>) { return this.api.patch<Task>(`/tasks/${id}`, data); }
  delete(id: string)   { return this.api.delete<void>(`/tasks/${id}`); }
}
