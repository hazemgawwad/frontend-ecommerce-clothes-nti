import { Component,inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { CartService } from '../../services/cart.service';
import { RouterModule } from '@angular/router';
@Component({
  selector: 'app-cart',
  imports: [CommonModule,RouterModule],
  templateUrl: './cart.html',
  styleUrl: './cart.css',
})
export class Cart {
  public cartService = inject(CartService);

  removeItem(id: number) {
    this.cartService.removeFromCart(id);
  }

  clearAll() {
    if(confirm('Are you sure you want to clear the cart?')) {
      this.cartService.clearCart();
    }
  }
}
