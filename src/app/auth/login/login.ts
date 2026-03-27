import { Component, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { Router } from '@angular/router';
import { AuthService } from '../../services/auth/auth.service';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-login',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './login.html',
  styleUrl: './login.css'
})
export class LoginComponent {
  private authService = inject(AuthService);
  private router = inject(Router);

  loginData = { email: '', password: '' };
  loading = signal(false);

  onLogin() {
    localStorage.removeItem('user');
  if (!this.loginData.email || !this.loginData.password) return;
  this.loading.set(true);

  this.authService.login(this.loginData).subscribe({
    next: (res: any) => {
      this.loading.set(false);

      console.log('Login Success, Signal Value:', this.authService.currentUser());

      Swal.fire({
        icon: 'success',
        title: `أهلاً بك`,
        timer: 1000,
        showConfirmButton: false
      }).then(() => {
        this.router.navigateByUrl('/').then(() => {
this.router.navigateByUrl('/');
        });
      });
    },
    error: (err) => {
      this.loading.set(false);
      Swal.fire({ icon: 'error', title: 'فشل الدخول', text: 'بيانات غير صحيحة' });
    }
  });
}
}
