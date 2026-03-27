import { Component, inject } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { CartService } from '../../services/cart.service';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-checkout',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './checkout.html',
  styleUrl: './checkout.css',
})
export class Checkout {
  private fb = inject(FormBuilder);
  public cartService = inject(CartService);
  private router = inject(Router);

  checkoutForm = this.fb.group({
    address: ['', Validators.required],
    phone: ['', [Validators.required, Validators.pattern('^01[0125][0-9]{8}$')]],
    paymentMethod: ['cash', Validators.required]
  });

  placeOrder() {
  if (this.checkoutForm.valid) {

    const shippingDetails = {
      address: this.checkoutForm.value.address,
      city: 'Cairo',
      postalCode: '12345',
      country: 'Egypt',
      phone: this.checkoutForm.value.phone
    };

    Swal.fire({
      title: 'ordering...',
      allowOutsideClick: false,
      didOpen: () => {
        Swal.showLoading();
      }
    });

    this.cartService.placeOrder(shippingDetails).subscribe({
      next: () => {
        Swal.fire({
          icon: 'success',
          title: 'Order Placed Successfully',
          text: 'Your order has been placed and we will contact you soon!',
          confirmButtonText: 'OK'
        }).then(() => {
          this.cartService.clearCart();
          this.router.navigate(['/']);
        });
      },

      error: (err) => {
        console.error('Error Details:', err.error);

        if (err.status === 401) {
          Swal.fire({
            icon: 'warning',
            title: 'Session Expired',
            text: 'Please log in again'
          }).then(() => {
            this.router.navigate(['/login']);
          });
        } else {
          Swal.fire({
            icon: 'error',
            title: 'Order Error',
            text: 'Please check your data and try again'
          });
        }
      }
    });

  } else {
    Swal.fire({
      icon: 'info',
      title: 'Missing Information',
      text: 'Please fill all fields correctly'
    });
  }
}
}
