import { Component } from '@angular/core';

@Component({
  template: `
  <section class="page">
    <h1>About Qamar Digital</h1>
    <p>Qamar Digital is a fictional web studio. It exists to present a realistic corporate website with an integrated customer pipeline.</p>
    <h2>Principles</h2>
    <ul>
      <li>Performance budgets on every page</li>
      <li>Accessible markup by default</li>
      <li>Every lead is followed up — automatically</li>
    </ul>
  </section>`,
  styles: [`.page{padding:3rem 2rem;max-width:720px;margin:0 auto;line-height:1.7}`]
})
export class AboutComponent {}
