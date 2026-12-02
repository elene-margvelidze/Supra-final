import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { RouterLink } from '@angular/router';
import {
  Subject,
  catchError,
  from,
  map,
  mergeMap,
  of,
  startWith,
  switchMap,
  toArray,
} from 'rxjs';
import { FavoritesService } from '../../core/favorites.service';
import { loadState } from '../../core/load-state';
import { Meal } from '../../core/meal.models';
import { MealService } from '../../core/meal.service';
import { FoodImageComponent } from '../../shared/food-image/food-image.component';
import { StatusComponent } from '../../shared/status/status.component';

interface SavedRecipe {
  id: string;
  meal: Meal | null;
  failed: boolean;
}

@Component({
  imports: [RouterLink, FoodImageComponent, StatusComponent],
  templateUrl: './favorites.component.html',
  styleUrl: './favorites.component.css',
})
export class FavoritesComponent {
  protected readonly favorites = inject(FavoritesService);
  private readonly meals = inject(MealService);
  protected readonly refresh = new Subject<void>();

  protected readonly state = toSignal(
    this.refresh.pipe(
      startWith(undefined),
      switchMap(() => {
        const ids = this.favorites.ids();
        return from(ids).pipe(
          mergeMap(
            (id) =>
              this.meals.getMeal(id).pipe(
                map((meal): SavedRecipe => ({ id, meal, failed: false })),
                catchError(() =>
                  of<SavedRecipe>({ id, meal: null, failed: true }),
                ),
              ),
            6,
          ),
          toArray(),
          map((results) =>
            results.sort((a, b) => ids.indexOf(a.id) - ids.indexOf(b.id)),
          ),
          loadState(),
        );
      }),
    ),
    { requireSync: true },
  );

  protected readonly recipes = computed(() => {
    const state = this.state();
    return state.status === 'ready'
      ? state.data.filter((recipe) => this.favorites.has(recipe.id))
      : [];
  });

  protected readonly hasFailed = computed(() =>
    this.recipes().some((recipe) => recipe.failed),
  );

  protected clearAll(): void {
    if (window.confirm('წავშალოთ ყველა შენახული რეცეპტი?'))
      this.favorites.clear();
  }
}
