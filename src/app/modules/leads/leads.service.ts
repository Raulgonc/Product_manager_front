// Service do módulo Leads — conecta com GET/POST/PATCH/DELETE /leads e POST /leads/:id/convert
import { Injectable, inject } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

export interface Lead {
  id: string;
  name: string;
  email: string;
  phone?: string;
  company?: string;
  source?: 'WEBSITE' | 'REFERRAL' | 'SOCIAL_MEDIA' | 'EMAIL' | 'OTHER';
  status: 'NEW' | 'CONTACTED' | 'QUALIFIED' | 'PROPOSAL' | 'NEGOTIATION' | 'WON' | 'LOST';
  notes?: string;
}

@Injectable({ providedIn: 'root' })
export class LeadsService {
  private api = inject(ApiService);

  getAll()              { return this.api.get<Lead[]>('/leads'); }
  getById(id: string)   { return this.api.get<Lead>(`/leads/${id}`); }
  create(data: Partial<Lead>) { return this.api.post<Lead>('/leads', data); }
  update(id: string, data: Partial<Lead>) { return this.api.patch<Lead>(`/leads/${id}`, data); }
  delete(id: string)    { return this.api.delete<void>(`/leads/${id}`); }
  // Converte o lead em cliente — cria um novo registro em Client
  convert(id: string)   { return this.api.post<any>(`/leads/${id}/convert`, {}); }
}
