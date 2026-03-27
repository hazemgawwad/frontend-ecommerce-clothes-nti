import { Injectable, inject, signal } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class CategoryService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/categories';

  categories = signal<any[]>([]);

  getCategories(): Observable<any> {
    return this.http.get<any>(this.apiUrl).pipe(
      tap((res) => {
        const data = res.data || res;
        this.categories.set(Array.isArray(data) ? data : []);
      })
    );
  }

  addCategory(categoryData: any): Observable<any> {
    return this.http.post(`${this.apiUrl}`, categoryData).pipe(
      tap((newCat: any) => {
        const currentData = this.categories();
        const addedItem = newCat.data || newCat;
        this.categories.set([...currentData, addedItem]);
        this.getCategories().subscribe();
      })
    );
  }

  deleteCategory(id: string): Observable<any> {
    return this.http.delete(`${this.apiUrl}/${id}`).pipe(
      tap(() => {
        this.categories.set(this.categories().filter(c => c._id !== id));
      })
    );
  }
}
