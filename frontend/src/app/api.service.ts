import { Injectable, inject } from '@angular/core';
import { HttpClient } from '@angular/common/http';

export interface Lead {
  _id: string; name: string; email: string; company?: string; message?: string;
  stage: 'new' | 'contacted' | 'qualified' | 'won' | 'lost';
  timeline: { at: string; kind: string; detail: string }[];
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private http = inject(HttpClient);
  private base = '/api';
  createLead(body: Record<string, unknown>) { return this.http.post<Lead>(`${this.base}/leads`, body); }
  leads() { return this.http.get<Lead[]>(`${this.base}/leads`); }
  moveStage(id: string, stage: string) { return this.http.post<Lead>(`${this.base}/leads/${id}/stage`, { stage }); }
  pipeline() { return this.http.get<Record<string, number>>(`${this.base}/pipeline`); }
  funnel() { return this.http.get<{ steps: { step: string; visitors: number }[] }>(`${this.base}/analytics/funnel`); }
}
