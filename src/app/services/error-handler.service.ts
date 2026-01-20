import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

export interface ErrorMessage {
  message: string;
  type: 'error' | 'warning' | 'success' | 'info';
  timestamp: Date;
}

@Injectable({
  providedIn: 'root'
})
export class ErrorHandlerService {
  private errorSubject = new BehaviorSubject<ErrorMessage | null>(null);
  public error$ = this.errorSubject.asObservable();

  showError(message: string): void {
    this.errorSubject.next({
      message,
      type: 'error',
      timestamp: new Date()
    });
    this.autoClear();
  }

  showSuccess(message: string): void {
    this.errorSubject.next({
      message,
      type: 'success',
      timestamp: new Date()
    });
    this.autoClear();
  }

  showWarning(message: string): void {
    this.errorSubject.next({
      message,
      type: 'warning',
      timestamp: new Date()
    });
    this.autoClear();
  }

  showInfo(message: string): void {
    this.errorSubject.next({
      message,
      type: 'info',
      timestamp: new Date()
    });
    this.autoClear();
  }

  clear(): void {
    this.errorSubject.next(null);
  }

  private autoClear(delay: number = 5000): void {
    setTimeout(() => this.clear(), delay);
  }
}
