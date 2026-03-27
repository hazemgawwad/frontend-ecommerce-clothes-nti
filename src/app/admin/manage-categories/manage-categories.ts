import { Component, OnInit, inject, signal, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CategoryService } from '../../services/category';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-manage-categories',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './manage-categories.html',
  styleUrl: './manage-categories.css',
})
export class ManageCategories implements OnInit {
  categoryService = inject(CategoryService);

  newCategory = { name: '', description: '', image: '', parent: null };
  loading = signal(false);

  mainCategories = computed(() =>
    this.categoryService.categories().filter((c: any) => !c.parent)
  );

  subCategories = computed(() =>
    this.categoryService.categories().filter((c: any) => c.parent)
  );

  ngOnInit() {
    this.categoryService.getCategories().subscribe();
  }

  saveCategory() {
    if (!this.newCategory.name) {
       Swal.fire('Warning', 'Please enter a category name', 'warning');
       return;
    }

    this.loading.set(true);
    const dataToSave = { ...this.newCategory, parent: this.newCategory.parent || null };

    this.categoryService.addCategory(dataToSave).subscribe({
      next: () => {
        this.loading.set(false);
        this.newCategory = { name: '', description: '', image: '', parent: null };
        Swal.fire('Success!', 'Category added successfully!', 'success');
      },
      error: (err) => {
        this.loading.set(false);
        Swal.fire('Error', err.error?.message || 'Failed to save category', 'error');
      }
    });
  }

  deleteCat(id: string) {
    Swal.fire({
      title: 'Are you sure?',
      text: "You won't be able to revert this!",
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
      cancelButtonText: 'Cancel'
    }).then((result) => {
      if (result.isConfirmed) {
        this.categoryService.deleteCategory(id).subscribe();
      }
    });
  }
}
