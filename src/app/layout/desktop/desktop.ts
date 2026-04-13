// Componente de área de trabalho — RGOVision.
// Renderiza ícones clicáveis sobre o wallpaper, estilo Windows 98/XP.
// Ao clicar em um ícone, abre uma nova janela via WindowService.

import { Component, inject } from '@angular/core';
import { WindowService } from '../../core/services/window.service';

interface DesktopIcon {
  label: string;  // nome exibido abaixo do ícone
  image: string;  // caminho da imagem em /public
}

@Component({
  selector: 'app-desktop',
  imports: [],
  templateUrl: './desktop.html',
  styleUrl: './desktop.scss',
})
export class Desktop {
  private ws = inject(WindowService);

  icons: DesktopIcon[] = [
    { label: 'Projects', image: '/projects_icon.png' },
    { label: 'Tasks',    image: '/Tasks_icon.png'    },
    { label: 'Clients',  image: '/clients_icon.png'  },
    { label: 'Leads',    image: '/leads_icon.png'    },
    { label: 'Billing',  image: '/Biling_icon.png'   },
  ];

  // Abre uma nova janela para o ícone clicado
  open(icon: DesktopIcon) {
    this.ws.open(icon.label, icon.image);
  }
}
