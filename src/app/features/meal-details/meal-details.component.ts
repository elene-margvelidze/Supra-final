import { Component, computed, effect, inject } from '@angular/core';
import { toObservable, toSignal } from '@angular/core/rxjs-interop';
import { Title } from '@angular/platform-browser';
import { ActivatedRoute, RouterLink } from '@angular/router';
import { Subject, combineLatest, map, of, startWith, switchMap } from 'rxjs';
import { FavoritesService } from '../../core/favorites.service';
import { LoadState, loadState } from '../../core/load-state';
import {
  Ingredient,
  IngredientSlot,
  Meal,
  MealSummary,
} from '../../core/meal.models';
import { MealService } from '../../core/meal.service';
import { FoodImageComponent } from '../../shared/food-image/food-image.component';
import { RecipeCardComponent } from '../../shared/recipe-card/recipe-card.component';
import { StatusComponent } from '../../shared/status/status.component';

function readIngredients(meal: Meal | null): Ingredient[] {
  if (!meal) return [];
  const ingredients: Ingredient[] = [];

  for (let slot = 1; slot <= 20; slot++) {
    const index = slot as IngredientSlot;
    const name = meal[`strIngredient${index}`]?.trim();
    if (name)
      ingredients.push({
        name,
        measure: meal[`strMeasure${index}`]?.trim() ?? '',
      });
  }

  return ingredients;
}

function externalUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value.trim());
    return url.protocol === 'https:' || url.protocol === 'http:'
      ? url.href
      : null;
  } catch {
    return null;
  }
}

@Component({
  imports: [
    RouterLink,
    FoodImageComponent,
    RecipeCardComponent,
    StatusComponent,
  ],
  templateUrl: './meal-details.component.html',
  styleUrl: './meal-details.component.css',
})
export class MealDetailsComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly meals = inject(MealService);
  private readonly title = inject(Title);
  protected readonly favorites = inject(FavoritesService);
  protected readonly retryMeal = new Subject<void>();
  protected readonly retryRelated = new Subject<void>();

  protected readonly state = toSignal(
    this.route.data.pipe(
      switchMap((data) => {
        const initial = data['meal'] as LoadState<Meal | null>;
        const id = this.route.snapshot.paramMap.get('id') ?? '';
        return this.retryMeal.pipe(
          switchMap(() => this.meals.getMeal(id).pipe(loadState())),
          startWith(initial),
        );
      }),
    ),
    { requireSync: true },
  );

  protected readonly meal = computed(() => {
    const state = this.state();
    return state.status === 'ready' ? state.data : null;
  });

  protected readonly ingredients = computed(() => readIngredients(this.meal()));
  protected readonly steps = computed(() => {
    const instructions = this.meal()?.strInstructions?.trim();
    if (!instructions) return [];
    const paragraphs = instructions.split(/\r?\n[ \t]*\r?\n/);
    if (paragraphs.length > 1) {
      return paragraphs.map((paragraph) => paragraph.trim()).filter(Boolean);
    }

    const lines = instructions.split(/\r?\n/).map((line) => line.trim());
    if (
      lines.length > 1 &&
      lines.slice(0, -1).every((line) => /[.!?]$/.test(line))
    ) {
      return lines;
    }
    return [instructions];
  });
  protected readonly tags = computed(() => [
    ...new Set(
      this.meal()
        ?.strTags?.split(',')
        .map((tag) => tag.trim())
        .filter(Boolean) ?? [],
    ),
  ]);
  protected readonly source = computed(() =>
    externalUrl(this.meal()?.strSource),
  );

  protected readonly related = toSignal(
    combineLatest([
      toObservable(this.meal),
      this.retryRelated.pipe(startWith(undefined)),
    ]).pipe(
      switchMap(([meal]) => {
        if (!meal?.strCategory)
          return of<LoadState<MealSummary[]>>({ status: 'ready', data: [] });
        return this.meals.filterByCategory(meal.strCategory).pipe(
          map((recipes) =>
            recipes
              .filter((recipe) => recipe.idMeal !== meal.idMeal)
              .slice(0, 4),
          ),
          loadState(),
        );
      }),
    ),
    { initialValue: { status: 'loading' } },
  );

  constructor() {
    effect(() => {
      const meal = this.meal();
      this.title.setTitle(meal ? `${meal.strMeal} | Supra` : 'რეცეპტი | Supra');
    });
  }

  protected ingredientImage(name: string): string {
    return `https://www.themealdb.com/images/ingredients/${encodeURIComponent(name)}.png`;
  }
}
