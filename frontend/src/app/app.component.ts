import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive, RouterOutlet, NavigationEnd } from '@angular/router';
import { filter } from 'rxjs';
import { AnalyticsService } from './analytics.service';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, RouterLink, RouterLinkActive],
  template: `
  <header class="site-header">
    <a class="brand" routerLink="/">Qamar<span> Digital</span></a>
    <nav>
      <a routerLink="/" routerLinkActive="on" [routerLinkActiveOptions]="{exact:true}">Home</a>
      <a routerLink="/services" routerLinkActive="on">Services</a>
      <a routerLink="/about" routerLinkActive="on">About</a>
      <a routerLink="/contact" routerLinkActive="on" class="cta">Contact</a>
    </nav>
  </header>
  <router-outlet/>
  <footer class="site-footer">
    <p>Qamar Digital is a fictional company. All names, leads and metrics are fictional content created for presentation purposes.</p>
  </footer>`,
  styles: [`
  .site-header{display:flex;justify-content:space-between;align-items:center;padding:1rem 2rem;background:#0e2233;color:#fff;position:sticky;top:0;z-index:10}
  .brand{font-weight:700;font-size:1.25rem;color:#fff;text-decoration:none}.brand span{color:#5cc8be}
  nav a{color:#dce8ef;text-decoration:none;margin-left:1.25rem;font-size:.95rem}nav a.on{color:#5cc8be}
  nav a.cta{background:#5cc8be;color:#0e2233;padding:.4rem .9rem;border-radius:6px;font-weight:600}
  .site-footer{background:#0e2233;color:#8fb0c0;padding:1.5rem 2rem;font-size:.8rem;text-align:center}
  @media(max-width:640px){
    .site-header{padding:.8rem 1rem;flex-wrap:wrap;gap:.5rem}
    nav{display:flex;flex-wrap:wrap}
    nav a{margin-left:.7rem;font-size:.85rem}
  }
  `]
})
export class AppComponent {
  constructor() {
    const router = inject(Router), analytics = inject(AnalyticsService);
    router.events.pipe(filter(e => e instanceof NavigationEnd)).subscribe(() => {
      analytics.track('page_view', { path: router.url });
    });
  }
}
