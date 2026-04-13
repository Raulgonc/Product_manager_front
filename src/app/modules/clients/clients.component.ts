import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { ClientsService, Client } from './clients.service';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-clients',
  imports: [FormsModule],
  templateUrl: './clients.component.html',
  styleUrl: './clients.component.scss',
})
export class ClientsComponent implements OnInit {
  private svc  = inject(ClientsService);
  private auth = inject(AuthService);

  clients   = signal<Client[]>([]);
  loading   = signal(true);
  error     = signal('');
  saving    = signal(false);
  formError = signal('');
  showForm  = signal(false);

  // null = criando novo | string = editando o id
  editingId = signal<string | null>(null);

  form = { name: '', email: '', phone: '', company: '', notes: '' };

  // Verifica se o usuário logado é ADMIN
  get isAdmin() { return this.auth.currentUser()?.role === 'ADMIN'; }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next:  data => { this.clients.set(data); this.loading.set(false); },
      error: err  => { this.error.set(err.error?.error || 'Erro ao carregar clientes'); this.loading.set(false); }
    });
  }

  openForm() {
    this.editingId.set(null);
    this.form = { name: '', email: '', phone: '', company: '', notes: '' };
    this.formError.set('');
    this.showForm.set(true);
  }

  // Pré-popula o formulário com os dados do cliente para edição
  openEdit(c: Client) {
    this.editingId.set(c.id);
    this.form = { name: c.name, email: c.email, phone: c.phone ?? '', company: c.company ?? '', notes: c.notes ?? '' };
    this.formError.set('');
    this.showForm.set(true);
  }

  submit() {
    if (!this.form.name || !this.form.email) { this.formError.set('Nome e email são obrigatórios.'); return; }
    this.saving.set(true);

    const id = this.editingId();
    const req = id
      ? this.svc.update(id, this.form)
      : this.svc.create(this.form);

    req.subscribe({
      next:  () => { this.saving.set(false); this.showForm.set(false); this.load(); },
      error: err => { this.saving.set(false); this.formError.set(err.error?.error || 'Erro ao salvar.'); }
    });
  }

  delete(id: string) {
    if (!confirm('Excluir este cliente? Esta ação não pode ser desfeita.')) return;
    this.svc.delete(id).subscribe({
      next:     () => this.clients.update(list => list.filter(c => c.id !== id)),
      complete: () => this.clients.update(list => list.filter(c => c.id !== id)),
      error:    err => alert(err.error?.error || 'Sem permissão para excluir.'),
    });
  }
}
