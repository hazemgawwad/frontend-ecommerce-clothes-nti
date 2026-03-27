import { Component, signal, inject, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReportService } from '../../services/report';

@Component({
  selector: 'app-overview',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './overview.html',
  styleUrl: './overview.css'
})
export class OverviewComponent implements OnInit {
  private reportService = inject(ReportService);

  summary = signal<any>(null);
  topProducts = signal<any[]>([]);
  loading = signal(true);

 ngOnInit() {
  this.reportService.getStats().subscribe({
    next: (res: any) => {
      const responseData = res.data || res;

      if (responseData) {
        this.summary.set(responseData.summary);
        this.topProducts.set(responseData.topProducts || []);
      }
      this.loading.set(false);
    },
    error: (err) => {
      console.error('Failed to fetch statistics:', err);
      this.loading.set(false);
    }
  });
}
}
