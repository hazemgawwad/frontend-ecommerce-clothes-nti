import { Component, OnInit, inject, signal } from '@angular/core';
import { CommonModule } from '@angular/common';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import Swal from 'sweetalert2';
@Component({
  selector: 'app-manage-users',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './mangeuser.html',
  styleUrl: './mangeuser.css'
})
export class ManageUsers implements OnInit {
  private http = inject(HttpClient);

  users = signal<any[]>([]);
  loading = signal(true);
  apiUrl = 'http://localhost:5000/api/users';

  ngOnInit() {
    this.loadUsers();
  }

  loadUsers() {
    this.loading.set(true);
    this.http.get<any[]>(this.apiUrl).subscribe({
      next: (res: any) => {
        this.users.set(res.data || res);
        this.loading.set(false);
      },
      error: (err) => {
        console.error('Error fetching users', err);
        this.loading.set(false);
      }
    });
  }

toggleAdmin(user: any) {
  const updatedStatus = !user.isAdmin;

  Swal.fire({
    title: 'are you sure?',
    text: `Do you want to change the permissions of ${user.name}?`,
    icon: 'question',
    showCancelButton: true,
    confirmButtonText: 'Yes',
    cancelButtonText: 'No'
  }).then((result) => {
    if (result.isConfirmed) {
      this.http.put(`${this.apiUrl}/${user._id}`, { isAdmin: updatedStatus }).subscribe({
        next: () => {
          this.loadUsers();
          Swal.fire('Done', 'permissions updated successfully', 'success');
        },
        error: (err) => Swal.fire('Error', 'Failed to update permissions: ' + err.error.message, 'error')
      });
    }
  });
}

deleteUser(id: string) {
  Swal.fire({
    title: 'are you sure?',
    text: 'You will not be able to revert this!',
    icon: 'warning',
    showCancelButton: true,
    confirmButtonText: 'Yes, delete it',
    cancelButtonText: 'Cancel'
  }).then((result) => {
    if (result.isConfirmed) {
      this.http.delete(`${this.apiUrl}/${id}`).subscribe({
        next: () => {
          this.users.update(prev => prev.filter(u => u._id !== id));
          Swal.fire('Deleted!', 'The user has been deleted.', 'success');
        },
        error: (err) => Swal.fire('Error', 'Error deleting user: ' + err.error.message, 'error')
      });
    }
  });
}
}
