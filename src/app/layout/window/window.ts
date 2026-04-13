// Componente de janela estilo Windows 98 — RGOVision.
// Cada instância é independente: posição, tamanho e estado próprios.
// Carrega o componente do módulo correto baseado em win.title.

import { Component, Input, signal, HostListener, HostBinding, inject } from '@angular/core';
import { NgStyle } from '@angular/common';
import { WindowService, WindowInstance } from '../../core/services/window.service';
import { ProjectsComponent } from '../../modules/projects/projects.component';
import { TasksComponent } from '../../modules/tasks/tasks.component';
import { ClientsComponent } from '../../modules/clients/clients.component';
import { LeadsComponent } from '../../modules/leads/leads.component';
import { BillingComponent } from '../../modules/billing/billing.component';

@Component({
  selector: 'app-window',
  imports: [NgStyle, ProjectsComponent, TasksComponent, ClientsComponent, LeadsComponent, BillingComponent],
  templateUrl: './window.html',
  styleUrl: './window.scss',
})
export class Window {
  @Input() win!: WindowInstance;

  ws = inject(WindowService);

  isMaximized = signal(false);

  x      = signal(100 + Math.random() * 80);
  y      = signal(40  + Math.random() * 40);
  width  = signal(920);
  height = signal(560);

  private saved = { x: 0, y: 0, w: 920, h: 560 };

  private isDragging   = false;
  private dragOffsetX  = 0;
  private dragOffsetY  = 0;

  private isResizing       = false;
  private resizeOriginX    = 0;
  private resizeOriginY    = 0;
  private resizeOriginW    = 0;
  private resizeOriginH    = 0;

  @HostBinding('class.interacting') get interacting() {
    return this.isDragging || this.isResizing;
  }

  get windowStyle(): Record<string, string> {
    if (this.isMaximized()) {
      return { top: '0', left: '0', width: '100%', height: '100%' };
    }
    return {
      top:    this.y()      + 'px',
      left:   this.x()      + 'px',
      width:  this.width()  + 'px',
      height: this.height() + 'px',
    };
  }

  startDrag(e: MouseEvent) {
    if (this.isMaximized()) return;
    this.isDragging  = true;
    this.dragOffsetX = e.clientX - this.x();
    this.dragOffsetY = e.clientY - this.y();
    e.preventDefault();
  }

  startResize(e: MouseEvent) {
    if (this.isMaximized()) return;
    this.isResizing    = true;
    this.resizeOriginX = e.clientX;
    this.resizeOriginY = e.clientY;
    this.resizeOriginW = this.width();
    this.resizeOriginH = this.height();
    e.preventDefault();
    e.stopPropagation();
  }

  @HostListener('document:mousemove', ['$event'])
  onMouseMove(e: MouseEvent) {
    if (this.isDragging) {
      this.x.set(e.clientX - this.dragOffsetX);
      this.y.set(e.clientY - this.dragOffsetY);
    }
    if (this.isResizing) {
      this.width.set(Math.max(380, this.resizeOriginW + (e.clientX - this.resizeOriginX)));
      this.height.set(Math.max(240, this.resizeOriginH + (e.clientY - this.resizeOriginY)));
    }
  }

  @HostListener('document:mouseup')
  onMouseUp() {
    this.isDragging = false;
    this.isResizing = false;
  }

  toggleMaximize() {
    if (this.isMaximized()) {
      this.x.set(this.saved.x);
      this.y.set(this.saved.y);
      this.width.set(this.saved.w);
      this.height.set(this.saved.h);
      this.isMaximized.set(false);
    } else {
      this.saved = { x: this.x(), y: this.y(), w: this.width(), h: this.height() };
      this.isMaximized.set(true);
    }
  }

  minimize() {
    this.ws.minimize(this.win.id);
  }

  close() {
    this.ws.close(this.win.id);
  }
}
