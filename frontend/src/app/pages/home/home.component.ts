import { Component } from '@angular/core';
import { RouterLink } from '@angular/router';

@Component({
  imports: [RouterLink],
  template: `
  <section class="hero">
    <h1>Web platforms that turn visitors into customers</h1>
    <p>Qamar Digital designs and builds corporate websites with an integrated customer pipeline — so every inquiry is captured, tracked and followed up.</p>
    <a class="btn" routerLink="/contact">Start a project</a>
  </section>
  <section class="cards">
    @for (s of highlights; track s.title) {
      <article class="card">
        <h3>{{ s.title }}</h3><p>{{ s.text }}</p>
      </article>
    }
  </section>`,
  styles: [`
  .hero{padding:5rem 2rem;text-align:center;background:linear-gradient(160deg,#0e2233,#16465e);color:#fff}
  .hero h1{color:#fff;font-size:2.4rem;max-width:22ch;margin:0 auto 1rem}
  .hero p{max-width:52ch;margin:0 auto 2rem;color:#cfe4ee}
  .btn{background:#5cc8be;color:#0e2233;padding:.8rem 1.6rem;border-radius:8px;font-weight:700;text-decoration:none}
  .cards{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:1.25rem;padding:3rem 2rem;max-width:1000px;margin:0 auto}
  .card{border:1px solid #e2ecf1;border-radius:12px;padding:1.5rem}
  .card h3{margin-top:0;color:#0e2233}
  @media(max-width:640px){.hero{padding:3rem 1rem}.hero h1{font-size:1.7rem}.cards{padding:2rem 1rem}}
  `]
})
export class HomeComponent {
  highlights = [
    { title: 'Corporate websites', text: 'Fast, accessible marketing sites tuned for search and conversion.' },
    { title: 'Integrated CRM', text: 'Every form submission lands in a pipeline your team actually uses.' },
    { title: 'Follow-up automation', text: 'Stage-based email sequences keep prospects warm without manual work.' },
    { title: 'Funnel analytics', text: 'See where visitors convert — and where they drop off.' },
  ];
}
