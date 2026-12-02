import { Component, computed, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Router, RouterLink } from '@angular/router';
import { Subject, startWith, switchMap } from 'rxjs';
import { loadState } from '../../core/load-state';
import { SearchQuery } from '../../core/meal.models';
import { MealService } from '../../core/meal.service';
import { CategoryCardComponent } from '../../shared/category-card/category-card.component';
import { FoodImageComponent } from '../../shared/food-image/food-image.component';
import { SearchFormComponent } from '../../shared/search-form/search-form.component';
import { StatusComponent } from '../../shared/status/status.component';

const homeCategories = [
  'Beef',
  'Chicken',
  'Dessert',
  'Lamb',
  'Pasta',
  'Seafood',
  'Vegetarian',
  'Breakfast',
];
const homeAreas = [
  'American',
  'British',
  'Chinese',
  'French',
  'Greek',
  'Indian',
  'Italian',
  'Japanese',
  'Mexican',
  'Moroccan',
  'Thai',
  'Turkish',
];

@Component({
  imports: [
    RouterLink,
    CategoryCardComponent,
    FoodImageComponent,
    SearchFormComponent,
    StatusComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
})
export class HomeComponent {
  private readonly router = inject(Router);
  private readonly meals = inject(MealService);
  protected readonly randomRefresh = new Subject<void>();
  protected readonly categoryRefresh = new Subject<void>();
  protected readonly areaRefresh = new Subject<void>();

  protected readonly random = toSignal(
    this.randomRefresh.pipe(
      startWith(undefined),
      switchMap(() => this.meals.getRandomMeal().pipe(loadState())),
    ),
    { requireSync: true },
  );

  protected readonly categories = toSignal(
    this.categoryRefresh.pipe(
      startWith(undefined),
      switchMap(() => this.meals.getCategories().pipe(loadState())),
    ),
    { requireSync: true },
  );

  protected readonly areas = toSignal(
    this.areaRefresh.pipe(
      startWith(undefined),
      switchMap(() => this.meals.getAreas().pipe(loadState())),
    ),
    { requireSync: true },
  );

  protected readonly featuredCategories = computed(() => {
    const state = this.categories();
    if (state.status !== 'ready') return [];
    return homeCategories.flatMap((name) =>
      state.data.filter((category) => category.strCategory === name),
    );
  });

  protected readonly featuredAreas = computed(() => {
    const state = this.areas();
    if (state.status !== 'ready') return [];
    return homeAreas.filter((name) =>
      state.data.some((area) => area.value === name),
    );
  });

  protected search({ q, mode }: SearchQuery): void {
    void this.router.navigate(['/search'], {
      queryParams: { q: q || null, mode: mode === 'name' ? null : mode },
    });
  }
}
