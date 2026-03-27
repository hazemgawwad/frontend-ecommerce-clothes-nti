import { Component, inject, signal, effect } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule, Router } from '@angular/router'; // ضفنا الـ Router للـ Logout
import { SocketService } from '../services/socket';
import { AuthService } from '../services/auth/auth.service'; // ضفنا السيرفيس بتاعتك

@Component({
  selector: 'app-admin',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin.html',
  styleUrl: './admin.css'
})
export class AdminComponent {
  private socketService = inject(SocketService);
  private authService = inject(AuthService);
  private router = inject(Router);

  notifications = signal<any[]>([]);

  constructor() {
    effect(() => {
      const newOrder = this.socketService.newOrderNotification();
      if (newOrder) {
        this.notifications.update(prev => [newOrder, ...prev]);
        console.log('Order Received in Admin Dashboard:', newOrder);
      }
    });
  }

  onLogout() {
    if (confirm('Are you sure you want to logout?')) {
      this.authService.logout();
      this.router.navigate(['/login']);
    }
  }

  clearNotifications() {
    this.notifications.set([]);
  }
}
