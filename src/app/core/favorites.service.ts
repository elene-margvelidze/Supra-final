import { DOCUMENT } from '@angular/common';
import { Injectable, computed, inject, signal } from '@angular/core';

const storageKey = 'favorites';

@Injectable({ providedIn: 'root' })
export class FavoritesService {
  private readonly browser = inject(DOCUMENT).defaultView;
  private readonly savedIds = signal(this.read());
  readonly ids = this.savedIds.asReadonly();
  readonly count = computed(() => this.ids().length);

  has(id: string): boolean {
    return this.ids().includes(id);
  }

  add(id: string): void {
    if (/^\d+$/.test(id) && !this.has(id)) this.save([...this.ids(), id]);
  }

  remove(id: string): void {
    this.save(this.ids().filter((saved) => saved !== id));
  }

  toggle(id: string): void {
    if (this.has(id)) {
      this.remove(id);
    } else {
      this.add(id);
    }
  }

  clear(): void {
    this.save([]);
  }

  private read(): string[] {
    try {
      const current = this.browser?.localStorage.getItem(storageKey);
      const stored: unknown = JSON.parse(
        current ?? this.browser?.localStorage.getItem('supra-favorites') ?? '[]',
      );
      if (!Array.isArray(stored)) return [];
      return [
        ...new Set(
          stored.map((entry: unknown) =>
            current == null && entry && typeof entry === 'object' && 'idMeal' in entry
              ? entry.idMeal
              : entry,
          ).filter(
            (id: unknown): id is string =>
              typeof id === 'string' && /^\d+$/.test(id),
          ),
        ),
      ];
    } catch {
      return [];
    }
  }

  private save(ids: string[]): void {
    this.savedIds.set(ids);
    try {
      this.browser?.localStorage.setItem(storageKey, JSON.stringify(ids));
    } catch {
      // The in-memory list stays usable when storage is unavailable.
    }
  }
}
