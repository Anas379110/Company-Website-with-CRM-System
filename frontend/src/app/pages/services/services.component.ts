import { Component, inject, OnInit } from '@angular/core';
import { RouterLink } from '@angular/router';
import { AnalyticsService } from '../../analytics.service';

@Component({
  imports: [RouterLink],
  template: `
  <section class="page">
    <h1>Services</h1>
    <div class="grid">
      @for (s of services; track s.title) {
        <article class="card">
          <h3>{{ s.title }}</h3>
          <p>{{ s.text }}</p>
          <p class="price">{{ s.price }}</p>
        </article>
      }
    </div>
    <a class="btn" routerLink="/contact">Request a quote</a>
  </section>`,
  styles: [`
  .page{padding:3rem 2rem;max-width:1000px;margin:0 auto}
  .grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:1.25rem;margin:2rem 0}
  .card{border:1px solid #e2ecf1;border-radius:12px;padding:1.5rem}
  .price{color:#16465e;font-weight:600}
  .btn{display:inline-block;background:#0e2233;color:#fff;padding:.7rem 1.4rem;border-radius:8px;text-decoration:none}
  `]
})
export class ServicesComponent implements OnInit {
  private analytics = inject(AnalyticsService);
  services = [
    { title: 'Website design & build', text: 'Corporate site with CMS, SEO foundations and performance budget.', price: 'From €4,900' },
    { title: 'CRM integration', text: 'Lead capture, pipeline stages and team notifications wired into your site.', price: 'From €2,400' },
    { title: 'Email automation', text: 'Stage-based sequences and templates your sales team can edit.', price: 'From €1,200' },
    { title: 'Analytics & funnels', text: 'First-party event tracking with funnel reports and dashboards.', price: 'From €900' },
  ];
  ngOnInit() { this.analytics.track('service_view'); }
}
