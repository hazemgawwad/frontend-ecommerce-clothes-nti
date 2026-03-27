import { Component, signal, inject, OnInit, computed } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CategoryService } from '../../services/category';
import Swal from 'sweetalert2';

@Component({
  selector: 'app-manage-products',
  standalone: true,
  imports: [CommonModule, ReactiveFormsModule],
  templateUrl: './manage-products.html',
  styleUrl: './manage-products.css',
})
export class ManageProducts implements OnInit {
  private fb = inject(FormBuilder);
  private productService = inject(ProductService);
  private categoryService = inject(CategoryService);

  products = signal<any[]>([]);
  categories = signal<any[]>([]);

  mainCategories = computed(() => this.categories().filter((c) => !c.parent));
  availableSubCategories = signal<any[]>([]);

  loading = signal(false);
  showForm = signal(false);
  isEditMode = signal(false);
  currentProductId = signal<string | null>(null);
  selectedFile: File | null = null;
  imagePreview = signal<string | null>(null);

  productForm = this.fb.group({
    name: ['', [Validators.required, Validators.minLength(3)]],
    price: [0, [Validators.required, Validators.min(1)]],
    mainCategory: ['', Validators.required],
    category: ['', Validators.required],
    brand: ['Generic', Validators.required],
    description: ['', Validators.required],
    countInStock: [10, [Validators.required, Validators.min(0)]],
  });

  ngOnInit() {
    this.loadProducts();
    this.loadCategories();
  }

  loadProducts() {
    this.loading.set(true);
    this.productService.getProducts().subscribe({
      next: (res: any) => {
        const data = res.data?.products || res.products || res;
        this.products.set(Array.isArray(data) ? data : []);
        this.loading.set(false);
      },
      error: () => this.loading.set(false),
    });
  }

  loadCategories() {
    this.categoryService.getCategories().subscribe({
      next: (res: any) => {
        const data = res.data || res;
        this.categories.set(Array.isArray(data) ? data : []);
      },
    });
  }

  onMainCategoryChange(parentId: string) {
    if (!parentId) {
      this.availableSubCategories.set([]);
      this.productForm.patchValue({ category: '' });
      return;
    }
    const subs = this.categories().filter((c) => (c.parent?._id || c.parent) === parentId);
    this.availableSubCategories.set(subs);
    this.productForm.patchValue({ category: '' });
  }

  openAddModal() {
    this.isEditMode.set(false);
    this.currentProductId.set(null);
    this.availableSubCategories.set([]);
    this.productForm.reset({ brand: 'Generic', countInStock: 10, mainCategory: '', category: '' });
    this.imagePreview.set(null);
    this.selectedFile = null;
    this.showForm.set(true);
  }

  openEditModal(product: any) {
    this.isEditMode.set(true);
    this.currentProductId.set(product._id);

    const cat = product.category;
    const parentId = cat?.parent?._id || cat?.parent || '';

    if (parentId) {
      const subs = this.categories().filter((c) => (c.parent?._id || c.parent) === parentId);
      this.availableSubCategories.set(subs);
      this.productForm.patchValue({
        mainCategory: parentId,
        category: cat._id || cat,
      });
    } else {
      this.onMainCategoryChange(cat._id || cat);
      this.productForm.patchValue({
        mainCategory: cat._id || cat,
        category: '',
      });
    }

    this.productForm.patchValue({
      name: product.name,
      price: product.price,
      brand: product.brand,
      description: product.description,
      countInStock: product.countInStock,
    });

    const fullImgPath = product.image?.startsWith('http')
      ? product.image
      : 'http://localhost:5000' + product.image;
    this.imagePreview.set(fullImgPath);
    this.showForm.set(true);
  }

  onFileSelected(event: any) {
    this.selectedFile = event.target.files[0];
    if (this.selectedFile) {
      const reader = new FileReader();
      reader.onload = () => this.imagePreview.set(reader.result as string);
      reader.readAsDataURL(this.selectedFile);
    }
  }

  submitProduct() {
    if (this.productForm.invalid) return;
    if (!this.isEditMode() && !this.selectedFile) {
      Swal.fire('Warning', 'Please select an image for the product', 'warning');
      return;
    }

    this.loading.set(true);
    const handleSave = (imagePath: string) => {
      const { mainCategory, ...formData } = this.productForm.value;
      const productData = { ...formData, image: imagePath };

      const request = this.isEditMode()
        ? this.productService.updateProduct(this.currentProductId()!, productData)
        : this.productService.createProduct(productData);

      request.subscribe({
        next: (res: any) => {
          this.loadProducts();
          Swal.fire('Success', this.isEditMode() ? 'Product updated successfully!' : 'Product added successfully!', 'success');
          this.closeModal();
        },
        error: (err) => {
          Swal.fire('Error', err.message, 'error');
          this.loading.set(false);
        },
      });
    };

    if (this.selectedFile) {
      this.productService.uploadImage(this.selectedFile).subscribe({
        next: (res) => handleSave(res.image),
        error: () => {
          Swal.fire('Error', 'Failed to upload image', 'error');
          this.loading.set(false);
        },
      });
    } else {
      const currentImg = this.imagePreview()?.replace('http://localhost:5000', '') || '';
      handleSave(currentImg);
    }
  }

  closeModal() {
    this.showForm.set(false);
  }

  deleteProduct(id: string) {
    Swal.fire({
      title: 'Are you sure?',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Yes, delete it',
    }).then((result) => {
      if (result.isConfirmed) {
        this.productService.deleteProduct(id).subscribe({
          next: () => {
            this.products.update((prev) => prev.filter((p) => p._id !== id));
            Swal.fire('Success!', 'Product deleted successfully', 'success');
          },
        });
      }
    });
  }
}
