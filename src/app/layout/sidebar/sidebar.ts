// Componente de navegação lateral da aplicação RGOVision.
// Exibe os links principais de módulos com ícones no estilo Y2K.
// Fica visível em todas as páginas após o login.

import { Component } from '@angular/core';
import { RouterLink, RouterLinkActive } from '@angular/router';

// Tipo que define cada item de navegação da sidebar
interface NavItem {
  label: string;  // nome exibido
  icon: string;   // símbolo unicode Y2K
  path: string;   // rota Angular
}

@Component({
  selector: 'app-sidebar',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './sidebar.html',
  styleUrl: './sidebar.scss',
})
export class Sidebar {
  // Lista de módulos navegáveis — cada item gera um link na sidebar
  navItems: NavItem[] = [
    { label: 'Projects',  icon: '◉', path: '/projects' },
    { label: 'Tasks',     icon: '◧', path: '/tasks'    },
    { label: 'Clients',   icon: '◈', path: '/clients'  },
    { label: 'Leads',     icon: '◆', path: '/leads'    },
    { label: 'Billing',   icon: '◎', path: '/billing'  },
  ];
}
