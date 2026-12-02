import {
  Component,
  computed,
  input,
  linkedSignal,
  output,
  signal,
} from '@angular/core';
import { SearchQuery } from '../../core/meal.models';

const modes = [
  { value: 'name', label: 'სახელით' },
  { value: 'ingredient', label: 'ინგრედიენტით' },
  { value: 'letter', label: 'ასოთი' },
] as const;

@Component({
  selector: 'app-search-form',
  templateUrl: './search-form.component.html',
  styleUrl: './search-form.component.css',
})
export class SearchFormComponent {
  readonly query = input<SearchQuery>({ q: '', mode: 'name' });
  readonly tabs = input(false);
  readonly edited = output<SearchQuery | null>();
  readonly submitted = output<SearchQuery>();

  protected readonly modes = modes;
  protected readonly text = linkedSignal(() => this.query().q);
  protected readonly mode = linkedSignal(() => this.query().mode);
  protected readonly showError = signal(false);
  protected readonly invalid = computed(
    () => this.mode() === 'letter' && !/^[a-z]$/i.test(this.text().trim()),
  );

  protected editText(text: string): void {
    this.text.set(text);
    this.edit();
  }

  protected editMode(value: string): void {
    const mode = modes.find((entry) => entry.value === value);
    if (!mode) return;
    this.mode.set(mode.value);
    this.edit();
  }

  protected submit(event: Event): void {
    event.preventDefault();
    this.showError.set(this.invalid());
    if (!this.invalid()) {
      this.submitted.emit({ q: this.text().trim(), mode: this.mode() });
    }
  }

  private edit(): void {
    this.showError.set(false);
    const q = this.text().trim();
    this.edited.emit(q && this.invalid() ? null : { q, mode: this.mode() });
  }
}
