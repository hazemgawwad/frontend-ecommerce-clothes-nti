import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';

@Injectable({ providedIn: 'root' })
export class ReportService {
  private http = inject(HttpClient);
  private apiUrl = 'http://localhost:5000/api/reports/stats';

  getStats() {
    return this.http.get<any>(this.apiUrl);
  }
}
