import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { BillingService, Invoice } from './billing.service';
import { ClientsService, Client } from '../clients/clients.service';
import { ProjectsService, Project } from '../projects/projects.service';
import { AuthService } from '../../core/services/auth.service';

const STATUS_LABEL: Record<string, string> = {
  DRAFT: 'Rascunho', SENT: 'Enviada', PAID: 'Paga', OVERDUE: 'Vencida', CANCELLED: 'Cancelada',
};

@Component({
  selector: 'app-billing',
  imports: [FormsModule, SlicePipe],
  templateUrl: './billing.component.html',
  styleUrl: './billing.component.scss',
})
export class BillingComponent implements OnInit {
  private svc         = inject(BillingService);
  private clientsSvc  = inject(ClientsService);
  private projectsSvc = inject(ProjectsService);
  private auth        = inject(AuthService);

  invoices  = signal<Invoice[]>([]);
  clients   = signal<Client[]>([]);
  projects  = signal<Project[]>([]);
  loading   = signal(true);
  error     = signal('');
  saving    = signal(false);
  formError = signal('');
  showForm  = signal(false);
  editingId = signal<string | null>(null);

  statuses = ['DRAFT', 'SENT', 'PAID', 'OVERDUE', 'CANCELLED'];

  // Billing: edição só altera status/dueDate/notes (API não permite editar itens)
  form = { clientId: '', projectId: '', dueDate: '', notes: '', status: '' };
  items = signal([{ description: '', quantity: 1, unitPrice: 0 }]);

  get isAdmin() { return this.auth.currentUser()?.role === 'ADMIN'; }

  ngOnInit() {
    this.load();
    this.clientsSvc.getAll().subscribe({ next: data => this.clients.set(data) });
    this.projectsSvc.getAll().subscribe({ next: data => this.projects.set(data) });
  }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next:  data => { this.invoices.set(data); this.loading.set(false); },
      error: err  => { this.error.set(err.error?.error || 'Erro ao carregar faturas'); this.loading.set(false); }
    });
  }

  openForm() {
    this.editingId.set(null);
    this.form = { clientId: '', projectId: '', dueDate: '', notes: '', status: '' };
    this.items.set([{ description: '', quantity: 1, unitPrice: 0 }]);
    this.formError.set('');
    this.showForm.set(true);
  }

  // Edição: pré-popula apenas os campos editáveis (status, dueDate, notes)
  openEdit(i: Invoice) {
    this.editingId.set(i.id);
    this.form = {
      clientId:  i.client?.id  ?? '',
      projectId: i.project?.id ?? '',
      dueDate:   i.dueDate ? i.dueDate.slice(0, 10) : '',
      notes:     i.notes   ?? '',
      status:    i.status,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  addItem()       { this.items.update(l => [...l, { description: '', quantity: 1, unitPrice: 0 }]); }
  removeItem(i: number) { this.items.update(l => l.filter((_, idx) => idx !== i)); }

  submit() {
    const id = this.editingId();

    if (id) {
      // Edição: só envia os campos que a API permite atualizar
      this.saving.set(true);
      this.svc.update(id, { status: this.form.status as Invoice['status'], dueDate: this.form.dueDate || undefined, notes: this.form.notes || undefined }).subscribe({
        next:  () => { this.saving.set(false); this.showForm.set(false); this.load(); },
        error: err => { this.saving.set(false); this.formError.set(err.error?.error || 'Erro ao salvar.'); }
      });
    } else {
      // Criação: envia tudo incluindo itens
      if (!this.form.clientId) { this.formError.set('Cliente é obrigatório.'); return; }
      if (this.items().some(i => !i.description)) { this.formError.set('Todos os itens precisam de descrição.'); return; }
      this.saving.set(true);
      this.svc.create({
        clientId:  this.form.clientId,
        projectId: this.form.projectId || undefined,
        dueDate:   this.form.dueDate   || undefined,
        notes:     this.form.notes     || undefined,
        items: this.items().map(i => ({ description: i.description, quantity: i.quantity, unitPrice: i.unitPrice, total: i.quantity * i.unitPrice })),
      }).subscribe({
        next:  () => { this.saving.set(false); this.showForm.set(false); this.load(); },
        error: err => { this.saving.set(false); this.formError.set(err.error?.error || 'Erro ao salvar.'); }
      });
    }
  }

  delete(id: string) {
    if (!confirm('Excluir esta fatura? Esta ação não pode ser desfeita.')) return;
    this.svc.delete(id).subscribe({
      next:     () => this.invoices.update(list => list.filter(i => i.id !== id)),
      complete: () => this.invoices.update(list => list.filter(i => i.id !== id)),
      error:    err => alert(err.error?.error || 'Sem permissão para excluir.'),
    });
  }

  statusLabel(s: string) { return STATUS_LABEL[s] ?? s; }
  formatCurrency(v?: number) { return v != null ? `R$ ${v.toFixed(2)}` : '—'; }
}
