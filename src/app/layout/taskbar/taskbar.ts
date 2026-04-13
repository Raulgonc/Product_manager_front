// Taskbar fixa na base da tela — estilo Windows 98.
// Contém: botão Start (menu home) + lista de janelas abertas (minimizadas ou não).
// Clicar em um item da taskbar alterna entre minimizar e restaurar a janela.

import { Component, inject, signal } from '@angular/core';
import { WindowService } from '../../core/services/window.service';

@Component({
  selector: 'app-taskbar',
  imports: [],
  templateUrl: './taskbar.html',
  styleUrl: './taskbar.scss',
})
export class Taskbar {
  ws = inject(WindowService);

  // Controla se o menu Start está aberto
  menuOpen = signal(false);

  toggleMenu() {
    this.menuOpen.update(v => !v);
  }

  // Fecha o menu ao clicar fora
  closeMenu() {
    this.menuOpen.set(false);
  }
}
