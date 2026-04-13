// Service do módulo Projects — conecta com GET/POST/PATCH/DELETE /projects
import { Injectable, inject } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

export interface Project {
  id: string;
  name: string;
  description?: string;
  status: 'PLANNING' | 'IN_PROGRESS' | 'ON_HOLD' | 'COMPLETED' | 'CANCELLED';
  budgetPlanned?: number;
  budgetUsed?: number;
  startDate?: string;
  deadline?: string;
  clientId?: string;   // usado no payload de criação/edição
  managerId?: string;  // usado no payload de criação/edição
  client?: { id: string; name: string };
  manager?: { id: number; name: string };
}

@Injectable({ providedIn: 'root' })
export class ProjectsService {
  private api = inject(ApiService);

  getAll()             { return this.api.get<Project[]>('/projects'); }
  getById(id: string)  { return this.api.get<Project>(`/projects/${id}`); }
  create(data: Partial<Project>) { return this.api.post<Project>('/projects', data); }
  update(id: string, data: Partial<Project>) { return this.api.patch<Project>(`/projects/${id}`, data); }
  delete(id: string)   { return this.api.delete<void>(`/projects/${id}`); }
}
