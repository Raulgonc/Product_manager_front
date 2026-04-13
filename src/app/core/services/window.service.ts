// Serviço de gerenciamento de janelas da área de trabalho.
// Mantém uma lista de janelas abertas — cada item é uma instância independente.
// Suporta: abrir, fechar, minimizar e restaurar janelas.

import { Injectable, signal } from '@angular/core';

export interface WindowInstance {
  id: number;
  title: string;
  icon: string;
  minimized: boolean; // true = janela oculta mas ativa na taskbar
}

@Injectable({ providedIn: 'root' })
export class WindowService {
  windows = signal<WindowInstance[]>([]);

  private nextId = 0;

  open(title: string, icon: string) {
    this.windows.update(list => [
      ...list,
      { id: this.nextId++, title, icon, minimized: false }
    ]);
  }

  close(id: number) {
    this.windows.update(list => list.filter(w => w.id !== id));
  }

  // Minimiza a janela — ela some do desktop mas fica na taskbar
  minimize(id: number) {
    this.windows.update(list =>
      list.map(w => w.id === id ? { ...w, minimized: true } : w)
    );
  }

  // Restaura a janela minimizada de volta ao desktop
  restore(id: number) {
    this.windows.update(list =>
      list.map(w => w.id === id ? { ...w, minimized: false } : w)
    );
  }

  // Alterna entre minimizar e restaurar — usado pelo clique na taskbar
  toggle(id: number) {
    const win = this.windows().find(w => w.id === id);
    if (!win) return;
    win.minimized ? this.restore(id) : this.minimize(id);
  }
}
