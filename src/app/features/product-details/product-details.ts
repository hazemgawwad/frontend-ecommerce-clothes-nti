import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ActivatedRoute, RouterModule } from '@angular/router';
import { HttpClient } from '@angular/common/http';
import { CartService } from '../../services/cart.service';
import { ProductService } from '../../services/product.service';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-product-details',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-details.html',
  styleUrl: './product-details.css',
})
export class ProductDetails implements OnInit {
  private route = inject(ActivatedRoute);
  private cartService = inject(CartService);
  private productService = inject(ProductService);
  private http = inject(HttpClient);
  public authService = inject(AuthService);

  product = signal<any | null>(null);
  reviews = signal<any[]>([]);
  reviewComment = signal('');
  reviewRating = signal(5);

  ngOnInit() {
    this.route.paramMap.subscribe(params => {
      const id = params.get('id');
      if (id) this.fetchData(id);
    });
  }

  fetchData(id: string) {
    this.productService.getProductById(id).subscribe({
      next: (res) => {
        const productData = res.data?.product || res.data || res;
        this.product.set(productData);
        this.loadReviews(id);
      },
      error: () => Swal.fire('Failed to load product data', 'error')
    });
  }

loadReviews(productId: string) {
  this.http.get(`http://localhost:5000/api/testimonials/${productId}`).subscribe({
    next: (res: any) => {
      this.reviews.set(res);
    }
  });
}

  submitReview() {
    const user = this.authService.currentUser();
    const productId = this.route.snapshot.paramMap.get('id');

    if (!user) {
      Swal.fire('Alert', 'Please log in first', 'warning');
      return;
    }

    const reviewData = {
      product: productId,
      name: user.name,
      role: user.isAdmin ? 'admin' : 'user',
      comment: this.reviewComment(),
      rating: Number(this.reviewRating())
    };

this.productService.addReview(reviewData).subscribe({
  next: () => {
    Swal.fire({
      icon: 'success',
      title: 'Review Submitted Successfully',
      timer: 1000,
      showConfirmButton: false
    });

    this.reviewComment.set('');

    if (productId) this.loadReviews(productId);
  },
  error: () => {
    Swal.fire('Error', 'Failed to submit review', 'error');
  }
});
  }

  getStars(rating: any) {
    const count = Math.floor(Number(rating || 0));
    return new Array(count);
  }

  addToCart() {
    if (this.product()) {
      this.cartService.addToCart(this.product());
      Swal.fire({ icon: 'success', title: 'Added to Cart', timer: 1000, showConfirmButton: false });
    }
  }
}
