import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { SlicePipe } from '@angular/common';
import { TasksService, Task } from './tasks.service';
import { ProjectsService, Project } from '../projects/projects.service';
import { AuthService } from '../../core/services/auth.service';

const STATUS_LABEL: Record<string, string> = {
  TODO: 'A Fazer', IN_PROGRESS: 'Em Andamento', REVIEW: 'Em Revisão', DONE: 'Concluído',
};
const PRIORITY_LABEL: Record<string, string> = {
  LOW: 'Baixa', MEDIUM: 'Média', HIGH: 'Alta', CRITICAL: 'Crítica',
};

@Component({
  selector: 'app-tasks',
  imports: [FormsModule, SlicePipe],
  templateUrl: './tasks.component.html',
  styleUrl: './tasks.component.scss',
})
export class TasksComponent implements OnInit {
  private svc         = inject(TasksService);
  private projectsSvc = inject(ProjectsService);
  private auth        = inject(AuthService);

  tasks     = signal<Task[]>([]);
  projects  = signal<Project[]>([]);
  loading   = signal(true);
  error     = signal('');
  saving    = signal(false);
  formError = signal('');
  showForm  = signal(false);
  editingId = signal<string | null>(null);

  priorities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  statuses   = ['TODO', 'IN_PROGRESS', 'REVIEW', 'DONE'];

  form = { title: '', projectId: '', description: '', priority: 'MEDIUM', deadline: '', status: 'TODO' };

  get isAdmin() { return this.auth.currentUser()?.role === 'ADMIN'; }

  ngOnInit() {
    this.load();
    this.projectsSvc.getAll().subscribe({ next: data => this.projects.set(data) });
  }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next:  data => { this.tasks.set(data); this.loading.set(false); },
      error: err  => { this.error.set(err.error?.error || 'Erro ao carregar tarefas'); this.loading.set(false); }
    });
  }

  openForm() {
    this.editingId.set(null);
    this.form = { title: '', projectId: '', description: '', priority: 'MEDIUM', deadline: '', status: 'TODO' };
    this.formError.set('');
    this.showForm.set(true);
  }

  openEdit(t: Task) {
    this.editingId.set(t.id);
    this.form = {
      title:       t.title,
      projectId:   t.project?.id ?? '',
      description: t.description ?? '',
      priority:    t.priority,
      deadline:    t.deadline ? t.deadline.slice(0, 10) : '',
      status:      t.status,
    };
    this.formError.set('');
    this.showForm.set(true);
  }

  submit() {
    if (!this.form.title || !this.form.projectId) { this.formError.set('Título e projeto são obrigatórios.'); return; }
    this.saving.set(true);

    const id = this.editingId();
    const payload: Partial<Task> = {
      title:       this.form.title,
      projectId:   this.form.projectId,
      description: this.form.description  || undefined,
      priority:    this.form.priority     as Task['priority'],
      deadline:    this.form.deadline     || undefined,
      ...(id ? { status: this.form.status as Task['status'] } : {}),
    };

    const req = id ? this.svc.update(id, payload) : this.svc.create(payload);

    req.subscribe({
      next:  () => { this.saving.set(false); this.showForm.set(false); this.load(); },
      error: err => { this.saving.set(false); this.formError.set(err.error?.error || 'Erro ao salvar.'); }
    });
  }

  complete(id: string) {
    this.svc.update(id, { status: 'DONE' }).subscribe({
      next: updated => this.tasks.update(list =>
        list.map(t => t.id === id ? { ...t, status: updated.status } : t)
      )
    });
  }

  delete(id: string) {
    if (!confirm('Excluir esta tarefa? Esta ação não pode ser desfeita.')) return;
    this.svc.delete(id).subscribe({
      next:     () => this.tasks.update(list => list.filter(t => t.id !== id)),
      complete: () => this.tasks.update(list => list.filter(t => t.id !== id)),
      error:    err => alert(err.error?.error || 'Sem permissão para excluir.'),
    });
  }

  statusLabel(s: string)   { return STATUS_LABEL[s]   ?? s; }
  priorityLabel(p: string) { return PRIORITY_LABEL[p] ?? p; }
}
