import { Component, inject, signal, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { AuthService } from '../../auth/auth';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-user-profile',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './user-profile.html',
  styleUrl: './user-profile.css'
})
export class UserProfile implements OnInit {
  public authService = inject(AuthService);
  private router = inject(Router);

  isEditing = signal(false);
  userForm: any = {};

  ngOnInit() {
    this.refreshForm();
  }

  refreshForm() {
    const user = this.authService.currentUser();
    if (user) {
      this.userForm = { ...user }; 
    } else {
      this.router.navigate(['/login']);
    }
  }

  toggleEdit() {
    this.isEditing.update(val => !val);
    if (!this.isEditing()) {
      this.refreshForm();
    }
  }

  saveChanges() {
    this.authService.updateProfile(this.userForm).subscribe({
      next: (res: any) => {
        const updatedUser = res.data?.user || res.user || res;
        this.userForm = { ...updatedUser };

        Swal.fire({
          icon: 'success',
          title: 'Update Successful!',
          timer: 1500,
          showConfirmButton: false
        });

        this.isEditing.set(false);
      },
      error: (err: any) => {
        Swal.fire({
          icon: 'error',
          title: 'Error',
          text: err.error?.message || 'An error occurred while updating'
        });
      }
    });
  }
}
