import { Component, inject, signal, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { LeadsService, Lead } from './leads.service';
import { AuthService } from '../../core/services/auth.service';

const STATUS_LABEL: Record<string, string> = {
  NEW: 'Novo', CONTACTED: 'Contactado', QUALIFIED: 'Qualificado',
  PROPOSAL: 'Proposta', NEGOTIATION: 'Negociação', WON: 'Ganho', LOST: 'Perdido',
};

@Component({
  selector: 'app-leads',
  imports: [FormsModule],
  templateUrl: './leads.component.html',
  styleUrl: './leads.component.scss',
})
export class LeadsComponent implements OnInit {
  private svc  = inject(LeadsService);
  private auth = inject(AuthService);

  leads     = signal<Lead[]>([]);
  loading   = signal(true);
  error     = signal('');
  saving    = signal(false);
  formError = signal('');
  showForm  = signal(false);
  editingId = signal<string | null>(null);

  sources  = ['WEBSITE', 'REFERRAL', 'SOCIAL_MEDIA', 'EMAIL', 'OTHER'];
  statuses = ['NEW', 'CONTACTED', 'QUALIFIED', 'PROPOSAL', 'NEGOTIATION', 'WON', 'LOST'];

  form = { name: '', email: '', phone: '', company: '', source: '', notes: '' };

  get isAdmin() { return this.auth.currentUser()?.role === 'ADMIN'; }

  ngOnInit() { this.load(); }

  load() {
    this.loading.set(true);
    this.svc.getAll().subscribe({
      next:  data => { this.leads.set(data); this.loading.set(false); },
      error: err  => { this.error.set(err.error?.error || 'Erro ao carregar leads'); this.loading.set(false); }
    });
  }

  openForm() {
    this.editingId.set(null);
    this.form = { name: '', email: '', phone: '', company: '', source: '', notes: '' };
    this.formError.set('');
    this.showForm.set(true);
  }

  openEdit(l: Lead) {
    this.editingId.set(l.id);
    this.form = { name: l.name, email: l.email, phone: l.phone ?? '', company: l.company ?? '', source: l.source ?? '', notes: l.notes ?? '' };
    this.formError.set('');
    this.showForm.set(true);
  }

  submit() {
    if (!this.form.name || !this.form.email) { this.formError.set('Nome e email são obrigatórios.'); return; }
    this.saving.set(true);

    const id  = this.editingId();
    const req = id
      ? this.svc.update(id, { ...this.form, source: this.form.source as Lead['source'] })
      : this.svc.create({ ...this.form, source: this.form.source as Lead['source'] });

    req.subscribe({
      next:  () => { this.saving.set(false); this.showForm.set(false); this.load(); },
      error: err => { this.saving.set(false); this.formError.set(err.error?.error || 'Erro ao salvar.'); }
    });
  }

  convert(id: string) {
    if (!confirm('Converter este lead em cliente?')) return;
    this.svc.convert(id).subscribe({
      next:  () => { alert('Lead convertido em cliente com sucesso!'); this.leads.update(list => list.filter(l => l.id !== id)); },
      error: err => alert(err.error?.error || 'Erro ao converter lead.'),
    });
  }

  delete(id: string) {
    if (!confirm('Excluir este lead? Esta ação não pode ser desfeita.')) return;
    this.svc.delete(id).subscribe({
      next:     () => this.leads.update(list => list.filter(l => l.id !== id)),
      complete: () => this.leads.update(list => list.filter(l => l.id !== id)),
      error:    err => alert(err.error?.error || 'Sem permissão para excluir.'),
    });
  }

  statusLabel(s: string) { return STATUS_LABEL[s] ?? s; }
}
