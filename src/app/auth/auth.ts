import { Injectable, inject, signal, computed } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/users';

  private _currentUser = signal<any>(this.getUserFromStorage());

  currentUser = computed(() => this._currentUser());

  private getUserFromStorage() {
    try {
      const data = localStorage.getItem('user');
      return data ? JSON.parse(data) : null;
    } catch {
      return null;
    }
  }

  private setUserToStorage(user: any) {
    localStorage.setItem('user', JSON.stringify(user));
  }

  private setToken(token: string) {
    localStorage.setItem('token', token);
  }

  private setRole(isAdmin: boolean) {
    localStorage.setItem('role', isAdmin ? 'admin' : 'user');
  }

  private clearStorage() {
    localStorage.removeItem('user');
    localStorage.removeItem('token');
    localStorage.removeItem('role');
  }

  private updateUserState(user: any, token?: string) {
    if (!user) return;

    this._currentUser.set(user);
    this.setUserToStorage(user);

    if (token) {
      this.setToken(token);
      this.setRole(user.isAdmin);
    }
  }

  //  API Methods

  login(loginData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, loginData).pipe(
      tap((res: any) => {
        const user = res.data?.user || res.user || res;
        const token = res.data?.token || res.token;
        this.updateUserState(user, token);
        // localStorage.setItem('user', JSON.stringify(user));
        // localStorage.setItem('token', token);
      }),
    );
  }

  register(userData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}`, userData).pipe(
      tap((res: any) => {
        const user = res.data?.user || res.user || res;
        const token = res.data?.token || res.token;

        this.updateUserState(user, token);
      }),
    );
  }

  updateProfile(userData: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/profile`, userData).pipe(
      tap((res: any) => {
        const updatedUser = res.data?.user || res.user || res;

        const current = this._currentUser() || {};
        const merged = { ...current, ...updatedUser };

        this.updateUserState(merged);
      }),
    );
  }

  logout() {
    this.clearStorage();
    this._currentUser.set(null);
    window.location.href = '/login';
  }

  //  Helpers

  isAdmin(): boolean {
    const user = this._currentUser();
    return user?.isAdmin === true || user?.role === 'admin';
  }

  isLoggedIn(): boolean {
    return !!this._currentUser();
  }

  get token(): string | null {
    return localStorage.getItem('token');
  }
}
