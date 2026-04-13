// Componente de cabeçalho global da aplicação RGOVision.
// Responsabilidades:
//   - Exibir o título centralizado
//   - Gerenciar o formulário de login conectado ao AuthService (API real)
//   - Após login, exibir nome e status do usuário

import { Component, inject, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-header',
  imports: [FormsModule],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private authService = inject(AuthService);

  // Expõe o usuário logado para o template reagir automaticamente via signal
  currentUser = this.authService.currentUser;

  // Dados do formulário de login
  loginForm = { email: '', password: '' };

  // Mensagem de erro exibida abaixo do formulário
  errorMsg = signal('');

  // Indica se a requisição está em andamento (desabilita o botão)
  loading = signal(false);

  login() {
    if (!this.loginForm.email || !this.loginForm.password) return;

    this.loading.set(true);
    this.errorMsg.set('');

    this.authService.login(this.loginForm.email, this.loginForm.password).subscribe({
      next: () => {
        this.loading.set(false);
        this.loginForm = { email: '', password: '' };
      },
      error: (err) => {
        this.loading.set(false);
        // A API retorna { error: 'mensagem' } nos erros
        this.errorMsg.set(err.error?.error || 'Erro ao conectar com o servidor');
      }
    });
  }

  logout() {
    this.authService.logout();
  }
}
