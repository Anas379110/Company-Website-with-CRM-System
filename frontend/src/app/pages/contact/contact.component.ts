import { Component, inject, OnInit, signal } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { ApiService } from '../../api.service';
import { AnalyticsService } from '../../analytics.service';

@Component({
  imports: [ReactiveFormsModule],
  template: `
  <section class="page">
    <h1>Start a project</h1>
    <p>Tell us about your project. Your inquiry goes straight into our pipeline and gets an automatic follow-up.</p>
    @if (sent()) {
      <div class="ok">Thanks — your inquiry was captured and our team will follow up. (Fictional content.)</div>
    } @else {
      <form [formGroup]="form" (ngSubmit)="submit()">
        <label>Name <input formControlName="name" required></label>
        <label>Work email <input type="email" formControlName="email" required></label>
        <label>Company <input formControlName="company"></label>
        <label>Message <textarea formControlName="message" rows="4"></textarea></label>
        <button class="btn" type="submit" [disabled]="form.invalid || busy()">Send inquiry</button>
      </form>
    }
    @if (error()) { <p class="err">{{ error() }}</p> }
  </section>`,
  styles: [`
  .page{padding:3rem 2rem;max-width:560px;margin:0 auto}
  form{display:flex;flex-direction:column;gap:1rem;margin-top:1.5rem}
  label{display:flex;flex-direction:column;gap:.35rem;font-size:.9rem;color:#33475a}
  input,textarea{border:1px solid #c9d8e0;border-radius:8px;padding:.6rem;font:inherit}
  .btn{background:#0e2233;color:#fff;border:0;padding:.8rem;border-radius:8px;font-weight:700;cursor:pointer}
  .btn:disabled{opacity:.5;cursor:default}
  .ok{background:#e6f7f5;border:1px solid #5cc8be;border-radius:8px;padding:1rem;margin-top:1.5rem}
  .err{color:#b42323}
  `]
})
export class ContactComponent implements OnInit {
  private fb = inject(FormBuilder);
  private api = inject(ApiService);
  private analytics = inject(AnalyticsService);
  form = this.fb.group({ name: ['', Validators.required], email: ['', [Validators.required, Validators.email]], company: [''], message: [''] });
  sent = signal(false); busy = signal(false); error = signal('');
  ngOnInit() { this.analytics.track('contact_start'); }
  submit() {
    this.busy.set(true);
    this.api.createLead(this.form.value as Record<string, unknown>).subscribe({
      next: () => { this.sent.set(true); this.analytics.track('lead_submitted'); },
      error: () => { this.busy.set(false); this.error.set('Could not send. Please try again.'); },
    });
  }
}
