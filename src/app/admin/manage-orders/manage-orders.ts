import { Component, inject, OnInit, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-manage-orders',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './manage-orders.html',
  styleUrl: './manage-orders.css'
})
export class ManageOrders implements OnInit {
  private http = inject(HttpClient);
  orders = signal<any[]>([]);
  loading = signal(true);

  ngOnInit() {
    this.loadOrders();
  }

  loadOrders() {
    this.http.get<any>('http://localhost:5000/api/orders').subscribe({
      next: (res: any) => {
        this.orders.set(res.data);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching orders', err);
        this.loading.set(false);
      }
    });
  }
 deleteOrder(orderId: string) {
  Swal.fire({
    title: 'Are you sure?',
    text: 'You won\'t be able to revert this!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonColor: '#3085d6',
    cancelButtonColor: '#d33',
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel'
  }).then((result) => {
    if (result.isConfirmed) {
      this.http.delete(`http://localhost:5000/api/orders/${orderId}`).subscribe({
        next: () => {
          this.orders.update(prev => prev.filter(o => o._id !== orderId));

          Swal.fire({
            title: 'Success!',
            text: 'Order deleted successfully 🗑️',
            icon: 'success',
            timer: 1500,
            showConfirmButton: false
          });
        },
        error: () => {
          Swal.fire('Error!', 'An error occurred while deleting the order', 'error');
        }
      });
    }
  });
}



 updateStatus(orderId: string, status: string) {
  const msg = status === 'paid'
    ? 'هل تريد تأكيد استلام المبلغ؟'
    : 'هل تم توصيل الطلب بنجاح؟';

  let endpoint = status === 'delivered'
    ? `http://localhost:5000/api/orders/${orderId}/deliver`
    : `http://localhost:5000/api/orders/${orderId}/pay`;

  Swal.fire({
    title: msg,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'نعم',
    cancelButtonText: 'إلغاء',
    confirmButtonColor: '#22c55e',
    cancelButtonColor: '#6b7280'
  }).then((result) => {
    if (result.isConfirmed) {
      this.http.put(endpoint, {}).subscribe({
        next: () => {
          this.loadOrders();

          Swal.fire({
            title: 'تم التحديث!',
            icon: 'success',
            timer: 1200,
            showConfirmButton: false
          });
        },
        error: (err) => {
          Swal.fire('خطأ', err.error.message || 'فشل التحديث', 'error');
        }
      });
    }
  });
}
}
