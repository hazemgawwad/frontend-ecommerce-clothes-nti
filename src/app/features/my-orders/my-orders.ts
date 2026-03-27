import { Component, OnInit,inject,signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { CartService } from '../../services/cart.service';
@Component({
  selector: 'app-my-orders',
  imports: [CommonModule,RouterModule],
  templateUrl: './my-orders.html',
  styleUrl: './my-orders.css',
})
export class MyOrders implements OnInit {
  private cartService = inject(CartService);
  orders = signal<any[]>([]);

  ngOnInit() {
    this.cartService.getMyOrders().subscribe({
      next: (res) => {
        this.orders.set(res.data);
      },
      error: (err) => console.error('Error fetching orders:', err)
    });
  }
}
