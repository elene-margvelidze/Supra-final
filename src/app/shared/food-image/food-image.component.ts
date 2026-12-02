import { Component, input, linkedSignal } from '@angular/core';

@Component({
  selector: 'app-food-image',
  template: `
    @if (src() && !failed()) {
      <img
        [src]="src()"
        [alt]="alt()"
        [attr.loading]="priority() ? 'eager' : 'lazy'"
        [attr.fetchpriority]="priority() ? 'high' : null"
        decoding="async"
        (error)="failed.set(true)"
      />
    }
  `,
  styles: `
    :host {
      display: grid;
      place-items: center;
      overflow: hidden;
      background: var(--image-background);
      color: var(--muted);
    }
    img {
      width: 100%;
      height: 100%;
      min-height: 0;
      object-fit: var(--image-fit, cover);
    }
  `,
})
export class FoodImageComponent {
  readonly src = input<string | null>();
  readonly alt = input('');
  readonly priority = input(false);
  protected readonly failed = linkedSignal({
    source: this.src,
    computation: () => false,
  });
}
