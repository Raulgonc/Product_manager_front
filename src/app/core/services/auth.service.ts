// Serviço de autenticação — conecta com POST /auth/login da API.
// Responsabilidades:
//   - Realizar login e salvar token + dados do usuário no localStorage
//   - Expor o usuário logado como signal reativo para o header e outros componentes
//   - Realizar logout limpando o localStorage
//
// NOTA: todas as chamadas ao localStorage são guardadas por isPlatformBrowser()
// pois o SSR executa este serviço no Node.js onde localStorage não existe.

import { Injectable, inject, signal, PLATFORM_ID } from '@angular/core';
import { isPlatformBrowser } from '@angular/common';
import { ApiService } from './api.service';
import { tap } from 'rxjs/operators';

export interface User {
  id: number;
  name: string;
  email: string;
  role: string;
}

interface LoginResponse {
  user: User;
  token: string;
}

@Injectable({ providedIn: 'root' })
export class AuthService {
  private api        = inject(ApiService);
  private platformId = inject(PLATFORM_ID); // identifica se está rodando no browser ou no servidor SSR

  currentUser = signal<User | null>(this.loadUserFromStorage());

  // Só acessa localStorage se estiver no browser — no SSR retorna null
  private loadUserFromStorage(): User | null {
    if (!isPlatformBrowser(this.platformId)) return null;
    const stored = localStorage.getItem('user');
    return stored ? JSON.parse(stored) : null;
  }

  isLoggedIn(): boolean {
    if (!isPlatformBrowser(this.platformId)) return false;
    return !!localStorage.getItem('token');
  }

  login(email: string, password: string) {
    return this.api.post<LoginResponse>('/auth/login', { email, password }).pipe(
      tap(response => {
        if (!isPlatformBrowser(this.platformId)) return;
        localStorage.setItem('token', response.token);
        localStorage.setItem('user', JSON.stringify(response.user));
        this.currentUser.set(response.user);
      })
    );
  }

  logout() {
    if (isPlatformBrowser(this.platformId)) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
    }
    this.currentUser.set(null);
  }
}
