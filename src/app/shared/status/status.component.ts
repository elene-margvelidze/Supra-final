import { Component, input, output } from '@angular/core';

@Component({
  selector: 'app-status',
  template: `
    <div class="status">
      <p [attr.role]="kind() === 'error' ? 'alert' : 'status'">
        {{ message() }}
      </p>
      @if (kind() === 'error' && retryable()) {
        <button class="button" type="button" (click)="retry.emit()">
          ხელახლა ცდა
        </button>
      }
    </div>
  `,
  styles: `
    .status {
      padding: var(--space-4);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      background: var(--surface);
    }
    p {
      margin: 0;
      color: var(--muted);
    }
    button {
      margin-top: var(--space-3);
    }
  `,
})
export class StatusComponent {
  readonly kind = input<'loading' | 'empty' | 'error'>('empty');
  readonly message = input.required<string>();
  readonly retryable = input(true);
  readonly retry = output();
}
