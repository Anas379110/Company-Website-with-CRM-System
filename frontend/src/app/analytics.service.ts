import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

// First-party event collector. A GA4 measurement ID can be wired via
// environment config for production; this build verifies the first-party
// pipeline end to end.
@Injectable({ providedIn: 'root' })
export class AnalyticsService {
  private http = inject(HttpClient);
  private get visitor(): string {
    let v = localStorage.getItem('qd_visitor');
    if (!v) { v = crypto.randomUUID(); localStorage.setItem('qd_visitor', v); }
    return v;
  }
  track(name: string, meta?: Record<string, unknown>) {
    this.http.post('/api/events', { visitor: this.visitor, name, meta }).subscribe({ error: () => {} });
  }
}
