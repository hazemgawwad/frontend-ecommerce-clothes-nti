import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/users';

  currentUser = signal<any>(JSON.parse(localStorage.getItem('user') || 'null'));

  getUser() {
    return this.currentUser();
  }

  login(loginData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/login`, loginData).pipe(
      tap((res: any) => {
        this.saveUserData(res);
      })
    );
  }

private saveUserData(res: any) {
  const token = res.token || res.data?.token;

  let userData = res.data ? { ...res.data } : { ...res };

  if (userData.isAdmin === undefined) {
    userData.isAdmin = (userData.email === 'admin@test.com');
  }

  if (token) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(userData));
    this.currentUser.set(userData);
  }
}

  logout() {
    localStorage.clear();
    this.currentUser.set(null);
  }

 isAdmin(): boolean {
  const user = this.currentUser();
  return !!(user && user.isAdmin);
}

  checkAuth(): boolean {
    return !!this.currentUser();
  }
}
