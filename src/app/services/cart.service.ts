import { Injectable, signal, computed, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class CartService {
  private http = inject(HttpClient);

private cartItems = signal<any[]>(JSON.parse(localStorage.getItem('cart') || '[]'));
  cartCount = computed(() => this.cartItems().length);

  getCartItems() {
    return this.cartItems();
  }
getMyOrders() {
  const token = localStorage.getItem('token'); 
  const headers = { 'Authorization': `Bearer ${token}` };

  return this.http.get<any>('http://localhost:5000/api/orders/myorders', { headers });
}
  getTotalPrice(): number {
    return this.cartItems().reduce((total, item) => total + item.price, 0);
  }

  addToCart(product: any) {
  this.cartItems.update(prev => {
    const newCart = [...prev, product];
    localStorage.setItem('cart', JSON.stringify(newCart)); 
    return newCart;
  });
}

  removeFromCart(productId: string | number) {
    this.cartItems.update(prev => {
      const newCart = prev.filter(p => p._id !== productId);
      localStorage.setItem('cart', JSON.stringify(newCart));       return newCart;
    });
    console.log('productId to remove:', productId);
  }



placeOrder(shippingDetails: any) {
  const orderData = {
    orderItems: this.cartItems().map(item => ({
      product: item._id,
      name: item.name,
      qty: 1,
      price: item.price,
      image: item.image
    })),
    shippingAddress: {
      address: shippingDetails.address,
      city: 'Cairo',
      postalCode: '12345',
      country: 'Egypt'
    },
    paymentMethod: 'PayPal',
    itemsPrice: this.getTotalPrice(),
    taxPrice: 0,
    shippingPrice: 0,
    totalPrice: this.getTotalPrice()
  };

  return this.http.post('http://localhost:5000/api/orders', orderData);
}

  clearCart() {
    this.cartItems.set([]);
    localStorage.removeItem('cart'); 
    console.log('Cart cleared and storage updated');
  }
}
