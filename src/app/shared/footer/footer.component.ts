import { Component } from '@angular/core';

@Component({
  selector: 'app-footer',
  template: `
    <footer>
      <div class="container footer-inner">
        <span>Supra</span>
        <span
          >მონაცემები:
          <a href="https://www.themealdb.com/">TheMealDB</a></span
        >
      </div>
    </footer>
  `,
  styles: `
    footer {
      border-top: 1px solid var(--border);
      background: var(--surface);
    }
    .footer-inner {
      display: flex;
      flex-wrap: wrap;
      gap: 8px 16px;
      justify-content: space-between;
      padding-block: 16px;
      color: var(--muted);
      font-size: 0.78rem;
    }
  `,
})
export class FooterComponent {}
