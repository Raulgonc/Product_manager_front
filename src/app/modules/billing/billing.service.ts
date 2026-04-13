// Service do módulo Billing — conecta com GET/POST/PATCH/DELETE /invoices
import { Injectable, inject } from '@angular/core';
import { ApiService } from '../../core/services/api.service';

export interface Invoice {
  id: string;
  status: 'DRAFT' | 'SENT' | 'PAID' | 'OVERDUE' | 'CANCELLED';
  billingType?: string;
  dueDate?: string;
  notes?: string;
  totalAmount?: number;
  clientId?: string;   // usado no payload de criação
  projectId?: string;  // usado no payload de criação
  client?: { id: string; name: string };
  project?: { id: string; name: string };
  items?: { description: string; quantity: number; unitPrice: number; total: number }[];
}

@Injectable({ providedIn: 'root' })
export class BillingService {
  private api = inject(ApiService);

  getAll()             { return this.api.get<Invoice[]>('/invoices'); }
  getById(id: string)  { return this.api.get<Invoice>(`/invoices/${id}`); }
  create(data: Partial<Invoice>) { return this.api.post<Invoice>('/invoices', data); }
  update(id: string, data: Partial<Invoice>) { return this.api.patch<Invoice>(`/invoices/${id}`, data); }
  delete(id: string)   { return this.api.delete<void>(`/invoices/${id}`); }
}
