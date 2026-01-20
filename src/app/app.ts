import { Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterOutlet } from '@angular/router';
import { NavbarComponent } from './components/navbar/navbar';
import { ErrorHandlerService, ErrorMessage } from './services/error-handler.service';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [CommonModule, RouterOutlet, NavbarComponent],
  templateUrl: './app.html',
  styleUrls: ['./app.css']
})
export class AppComponent {
  title = 'Knygų Saugojimo Sistema';
  currentError: ErrorMessage | null = null;
  isClosing = false;

  constructor(private errorHandler: ErrorHandlerService) {
    this.errorHandler.error$.subscribe(error => {
      this.currentError = error;
      this.isClosing = false;
    });
  }

  closeAlert(): void {
    this.isClosing = true;
    setTimeout(() => {
      this.errorHandler.clear();
      this.isClosing = false;
    }, 300);
  }

  getToastClass(): string {
    if (!this.currentError) return '';

    let baseClass = this.isClosing ? 'hiding ' : '';

    switch (this.currentError.type) {
      case 'error': return baseClass + 'bg-danger text-white';
      case 'success': return baseClass + 'bg-success text-white';
      case 'warning': return baseClass + 'bg-warning';
      case 'info': return baseClass + 'bg-info';
      default: return baseClass + 'bg-light';
    }
  }

  getToastHeaderClass(): string {
    if (!this.currentError) return '';

    switch (this.currentError.type) {
      case 'error': return 'bg-danger text-white';
      case 'success': return 'bg-success text-white';
      case 'warning': return 'bg-warning';
      case 'info': return 'bg-info text-white';
      default: return 'bg-light';
    }
  }

  getAlertIcon(): string {
    if (!this.currentError) return '';

    switch (this.currentError.type) {
      case 'error': return 'bi-exclamation-triangle-fill';
      case 'success': return 'bi-check-circle-fill';
      case 'warning': return 'bi-exclamation-circle-fill';
      case 'info': return 'bi-info-circle-fill';
      default: return 'bi-info-circle-fill';
    }
  }

  getToastTitle(): string {
    if (!this.currentError) return '';

    switch (this.currentError.type) {
      case 'error': return 'Klaida';
      case 'success': return 'Pavyko';
      case 'warning': return 'Įspėjimas';
      case 'info': return 'Informacija';
      default: return 'Pranešimas';
    }
  }

  getTimeAgo(): string {
    if (!this.currentError) return '';

    const now = new Date();
    const diff = Math.floor((now.getTime() - this.currentError.timestamp.getTime()) / 1000);

    if (diff < 60) return 'Ką tik';
    if (diff < 3600) return `Prieš ${Math.floor(diff / 60)} min.`;
    return `Prieš ${Math.floor(diff / 3600)} val.`;
  }
}
