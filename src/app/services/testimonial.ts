import { inject, Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable } from 'rxjs';

@Injectable({ providedIn: 'root' })
export class TestimonialService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/testimonials';

  getAll(): Observable<any[]> {
    return this.http.get<any[]>(this.apiUrl);
  }
}
