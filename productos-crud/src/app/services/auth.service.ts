import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private tokenSubject = new BehaviorSubject<string>(localStorage.getItem('bearer_token') || '');
  token$ = this.tokenSubject.asObservable();

  getToken(): string {
    return this.tokenSubject.value;
  }

  setToken(token: string): void {
    localStorage.setItem('bearer_token', token);
    this.tokenSubject.next(token);
  }

  clearToken(): void {
    localStorage.removeItem('bearer_token');
    this.tokenSubject.next('');
  }
}
