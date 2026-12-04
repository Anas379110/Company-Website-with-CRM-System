import { Component, inject, OnInit, signal, computed } from '@angular/core';
import { ApiService, Lead } from '../../api.service';

const STAGES = ['new', 'contacted', 'qualified', 'won', 'lost'] as const;
const NEXT: Record<string, string[]> = { new: ['contacted', 'lost'], contacted: ['qualified', 'lost'], qualified: ['won', 'lost'], won: [], lost: [] };

@Component({
  template: `
  <section class="page">
    <h1>CRM — Lead pipeline</h1>
    <div class="stats">
      <div class="stat"><strong>{{ total() }}</strong><span>total leads</span></div>
      @for (s of stages; track s) {
        <div class="stat"><strong>{{ pipe()[s] ?? 0 }}</strong><span>{{ s }}</span></div>
      }
    </div>
    <h2>Conversion funnel (first-party events)</h2>
    <div class="funnel">
      @for (f of funnel(); track f.step) {
        <div class="frow"><span class="fname">{{ f.step }}</span>
          <div class="bar" [style.width.%]="barWidth(f.visitors)"></div>
          <span class="fnum">{{ f.visitors }}</span></div>
      }
    </div>
    <h2>Pipeline board</h2>
    <div class="board">
      @for (s of stages; track s) {
        <div class="col">
          <h3>{{ s }} <span class="n">{{ byStage(s).length }}</span></h3>
          @for (lead of byStage(s); track lead._id) {
            <article class="lead">
              <strong>{{ lead.name }}</strong>
              <span class="co">{{ lead.company || lead.email }}</span>
              <div class="actions">
                @for (nxt of nextFor(lead.stage); track nxt) {
                  <button (click)="move(lead, nxt)">→ {{ nxt }}</button>
                }
              </div>
              <details><summary>timeline ({{ lead.timeline.length }})</summary>
                <ul>@for (t of lead.timeline; track t.at) { <li>{{ t.kind }} — {{ t.detail }}</li> }</ul>
              </details>
            </article>
          }
        </div>
      }
    </div>
  </section>`,
  styles: [`
  .page{padding:2rem;max-width:1200px;margin:0 auto}
  .stats{display:flex;gap:1rem;flex-wrap:wrap;margin:1rem 0 2rem}
  .stat{background:#f2f7fa;border-radius:10px;padding:.8rem 1.2rem;text-align:center}
  .stat strong{display:block;font-size:1.4rem;color:#0e2233}.stat span{font-size:.8rem;color:#557}
  .funnel{max-width:560px;margin-bottom:2rem}
  .frow{display:flex;align-items:center;gap:.75rem;margin:.4rem 0}
  .fname{width:130px;font-size:.85rem}.fnum{font-weight:700;color:#16465e}
  .bar{height:14px;background:#5cc8be;border-radius:4px;min-width:2px}
  .board{display:grid;grid-template-columns:repeat(auto-fit,minmax(200px,1fr));gap:1rem;align-items:start}
  .col{background:#f7fafc;border-radius:12px;padding:.9rem}
  .col h3{margin:0 0 .8rem;text-transform:capitalize;font-size:.95rem}
  .n{background:#0e2233;color:#fff;border-radius:10px;padding:0 .45rem;font-size:.75rem}
  .lead{background:#fff;border:1px solid #e2ecf1;border-radius:10px;padding:.7rem;margin-bottom:.7rem;display:flex;flex-direction:column;gap:.3rem}
  .co{font-size:.8rem;color:#667}
  .actions{display:flex;gap:.4rem;flex-wrap:wrap}
  .actions button{border:1px solid #5cc8be;background:#fff;color:#0e2233;border-radius:6px;padding:.25rem .5rem;font-size:.75rem;cursor:pointer}
  details{font-size:.75rem;color:#556}ul{margin:.4rem 0;padding-left:1rem}
  `]
})
export class AdminComponent implements OnInit {
  private api = inject(ApiService);
  stages = STAGES;
  leads = signal<Lead[]>([]);
  pipe = signal<Record<string, number>>({});
  funnel = signal<{ step: string; visitors: number }[]>([]);
  total = computed(() => this.leads().length);
  byStage = (s: string) => this.leads().filter((l) => l.stage === s);
  nextFor = (s: string) => NEXT[s] ?? [];
  maxVisitors = computed(() => Math.max(1, ...this.funnel().map((f) => f.visitors)));
  barWidth(v: number) { return (v / this.maxVisitors()) * 100; }
  ngOnInit() { this.refresh(); }
  refresh() {
    this.api.leads().subscribe((l) => this.leads.set(l));
    this.api.pipeline().subscribe((p) => this.pipe.set(p));
    this.api.funnel().subscribe((f) => this.funnel.set(f.steps));
  }
  move(lead: Lead, stage: string) { this.api.moveStage(lead._id, stage).subscribe(() => this.refresh()); }
}
