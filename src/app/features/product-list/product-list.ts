import { Component, OnInit, inject, signal, computed, effect, untracked } from '@angular/core';
import { CommonModule } from '@angular/common';
import { RouterModule } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { ProductService } from '../../services/product.service';
import { CartService } from '../../services/cart.service';
import { CategoryService } from '../../services/category';
import { HttpParams } from '@angular/common/http';

@Component({
  selector: 'app-product-list',
  standalone: true,
  imports: [CommonModule, RouterModule, FormsModule],
  templateUrl: './product-list.html',
  styleUrl: './product-list.css'
})
export class ProductList implements OnInit {
  private productService = inject(ProductService);
  private cartService = inject(CartService);
  public categoryService = inject(CategoryService);

  allProducts = signal<any[]>([]);
  currentPage = signal(1);
  totalPages = signal(1);
  pageSize = 8;

  searchTerm = signal('');
  sortBy = signal('default');
  selectedCategory = signal('all');
  selectedSubCategory = signal('all');

  constructor() {
    effect(() => {
      this.searchTerm();
      this.sortBy();
      this.selectedCategory();
      this.selectedSubCategory();

      untracked(() => {
        this.currentPage.set(1);
        this.loadProducts();
      });
    }, { allowSignalWrites: true });
  }

  mainCategories = computed(() =>
    this.categoryService.categories().filter(c => !c.parent)
  );

  availableSubCategories = computed(() => {
    const parentId = this.selectedCategory();
    if (parentId === 'all') return [];
    return this.categoryService.categories().filter(c => {
      const pId = c.parent?._id || c.parent;
      return pId === parentId;
    });
  });

  ngOnInit() {
    this.categoryService.getCategories().subscribe();
  }

  onCategoryChange(newId: string) {
    this.selectedCategory.set(newId);
    this.selectedSubCategory.set('all');
  }

  loadProducts() {
    let params = new HttpParams()
      .set('page', this.currentPage().toString())
      .set('limit', this.pageSize.toString());

    if (this.searchTerm()) {
      params = params.set('keyword', this.searchTerm());
    }

    const catId = this.selectedSubCategory() !== 'all' ? this.selectedSubCategory() : this.selectedCategory();
    if (catId !== 'all') {
      params = params.set('category', catId);
    }

    if (this.sortBy() === 'low') params = params.set('sort', 'price');
    else if (this.sortBy() === 'high') params = params.set('sort', '-price');
    else params = params.set('sort', '-createdAt');

    this.productService.getProductsWithParams(params).subscribe({
      next: (res: any) => {
        const data = res.data?.products || res.products || [];
        this.allProducts.set(Array.isArray(data) ? data : []);
        this.totalPages.set(res.pages || 1);
      },
      error: (err) => {
        console.error('Error loading products:', err);
      }
    });
  }

  goToPage(page: number) {
    if (page >= 1 && page <= this.totalPages() && page !== this.currentPage()) {
      this.currentPage.set(page);
      this.loadProducts();
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  }

  addToCart(product: any) {
    this.cartService.addToCart(product);
  }
}
