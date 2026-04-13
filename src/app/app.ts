// Componente raiz da aplicação RGOVision.
// Renderiza o header, os ícones da área de trabalho e todas as janelas abertas.

import { Component, inject } from '@angular/core';
import { Header } from './layout/header/header';
import { Desktop } from './layout/desktop/desktop';
import { Window } from './layout/window/window';
import { Taskbar } from './layout/taskbar/taskbar';
import { WindowService } from './core/services/window.service';

@Component({
  selector: 'app-root',
  imports: [Header, Desktop, Window, Taskbar],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App {
  ws = inject(WindowService); // expõe a lista de janelas para o template
}
