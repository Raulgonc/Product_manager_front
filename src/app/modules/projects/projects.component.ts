import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { ProjectsService, Project } from './projects.service';
import { ClientsService, Client } from '../clients/clients.service';
import { AuthService } from '../../core/services/auth.service';

const STATUS_LABEL: Record<string, string> = {
  PLANNING: 'Planejamento', IN_PROGRESS: 'Em Andamento',
  ON_HOLD: 'Pausado', COMPLETED: 'Concluído', CANCELLED: 'Cancelado',
};

@Component({
  selector: 'app-projects',
  imports: [FormsModule, SlicePipe],
  templateUrl: './projects.component.html',
  styleUrl: './projects.component.scss',
})
export class ProjectsComponent implements OnInit {
  private svc        = inject(ProjectsService);
  private clientsSvc = inject(ClientsService);
  private auth       = inject(AuthService);

  projects  = signal<Project[]>([]);
  clients   = signal<Client[]>([]);
  loading   = signal(true);
  error     = signal('');
  saving    = signal(false);
  formError = signal('');
  showForm  = signal(false);
  editingId = signal<string | null>(null);

  statuses = ['PLANNING', 'IN_PROGRESS', 'ON_HOLD', 'COMPLETED', 'CANCELLED'];

  form = { name: '', clientId: '', description: '', budgetPlanned: '', deadline: '', status: '' };

  get isAdmin() { return this.auth.currentUser()?.role === 'ADMIN'; }

  ngOnInit() {
    this.load();
    this.clientsSvc.getAll().subscribe({ next: data => this.clients.set(data) });
  }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next:  data => { this.projects.set(data); this.loading.set(false); },
      error: err  => { this.error.set(err.error?.error || 'Erro ao carregar projetos'); this.loading.set(false); }
    });
  }

  openForm() {
    this.editingId.set(null);
    this.form = { name: '', clientId: '', description: '', budgetPlanned: '', deadline: '', status: '' };
    this.formError.set('');
    this.showForm.set(true);
  }

  openEdit(p: Project) {
    this.editingId.set(p.id);
    this.form = {
      name:          p.name,
      clientId:      p.client?.id ?? '',
      description:   p.description ?? '',
      budgetPlanned: p.budgetPlanned?.toString() ?? '',
      deadline:      p.deadline ? p.deadline.slice(0, 10) : '',
      status:        p.status,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  submit() {
    if (!this.form.name || !this.form.clientId) { this.formError.set('Nome e cliente são obrigatórios.'); return; }
    this.saving.set(true);

    const payload: Partial<Project> = {
      name:          this.form.name,
      clientId:      this.form.clientId,
      description:   this.form.description   || undefined,
      budgetPlanned: this.form.budgetPlanned  ? Number(this.form.budgetPlanned) : undefined,
      deadline:      this.form.deadline       || undefined,
      ...(this.editingId() && this.form.status ? { status: this.form.status as Project['status'] } : {}),
    };

    const id  = this.editingId();
    const req = id ? this.svc.update(id, payload) : this.svc.create(payload);

    req.subscribe({
      next:  () => { this.saving.set(false); this.showForm.set(false); this.load(); },
      error: err => { this.saving.set(false); this.formError.set(err.error?.error || 'Erro ao salvar.'); }
    });
  }

  complete(id: string) {
    this.svc.update(id, { status: 'COMPLETED' }).subscribe({
      next: updated => this.projects.update(list =>
        list.map(p => p.id === id ? { ...p, status: updated.status } : p)
      )
    });
  }

  delete(id: string) {
    if (!confirm('Excluir este projeto? Esta ação não pode ser desfeita.')) return;
    this.svc.delete(id).subscribe({
      next:     () => this.projects.update(list => list.filter(p => p.id !== id)),
      complete: () => this.projects.update(list => list.filter(p => p.id !== id)),
      error:    err => alert(err.error?.error || 'Sem permissão para excluir.'),
    });
  }

  statusLabel(s: string) { return STATUS_LABEL[s] ?? s; }
}
