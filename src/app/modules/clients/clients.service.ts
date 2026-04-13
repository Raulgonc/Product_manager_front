// Service do módulo Clients — conecta com GET/POST/PATCH/DELETE /clients
import { Injectable, inject } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

export interface Client {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  contractInfo?: string;
  notes?: string;
}

@Injectable({ providedIn: 'root' })
export class ClientsService {
  private api = inject(ApiService);

  getAll()             { return this.api.get<Client[]>('/clients'); }
  getById(id: string)  { return this.api.get<Client>(`/clients/${id}`); }
  create(data: Partial<Client>) { return this.api.post<Client>('/clients', data); }
  update(id: string, data: Partial<Client>) { return this.api.patch<Client>(`/clients/${id}`, data); }
  delete(id: string)   { return this.api.delete<void>(`/clients/${id}`); }
}
