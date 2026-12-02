import { HttpClient } from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Observable, forkJoin, map, of, shareReplay, switchMap } from 'rxjs';
import {
  Area,
  AreaOption,
  CategoryResponse,
  Meal,
  MealResponse,
  MealSummary,
  SearchCriteria,
} from './meal.models';

const apiUrl = 'https://www.themealdb.com/api/json/v1/1/';

@Injectable({ providedIn: 'root' })
export class MealService {
  private readonly http = inject(HttpClient);

  private readonly categories = this.http
    .get<CategoryResponse>(apiUrl + 'categories.php', { timeout: 10000 })
    .pipe(
      map((response) => response.categories ?? []),
      shareReplay({ bufferSize: 1, refCount: true }),
    );

  private readonly areas = this.getMeals<Area>('list.php', { a: 'list' }).pipe(
    map((areas): AreaOption[] => {
      const available = areas.filter((area) => area.strArea?.trim());
      const counts = new Map<string, number>();
      for (const { strArea } of available) {
        counts.set(strArea, (counts.get(strArea) ?? 0) + 1);
      }

      const options = new Map<string, AreaOption>();
      for (const { strArea, strCountry } of available) {
        const country = strCountry?.trim();
        const repeated = (counts.get(strArea) ?? 0) > 1 && !!country;
        const value = repeated ? country : strArea;
        const label = repeated ? `${strArea} (${country})` : strArea;
        options.set(value, { value, label, country });
      }
      return [...options.values()].sort((a, b) =>
        a.label.localeCompare(b.label, 'en'),
      );
    }),
    shareReplay({ bufferSize: 1, refCount: true }),
  );

  getRandomMeal() {
    return this.getMeals<Meal>('random.php', { t: Date.now().toString() }).pipe(
      map((meals) => meals[0] ?? null),
    );
  }

  getCategories() {
    return this.categories;
  }

  getAreas() {
    return this.areas;
  }

  searchByName(name: string) {
    return this.getMeals<Meal>('search.php', { s: name });
  }

  searchByLetter(letter: string) {
    return this.getMeals<Meal>('search.php', { f: letter.toLowerCase() });
  }

  filterByIngredient(ingredient: string) {
    return this.getMeals<MealSummary>('filter.php', { i: ingredient });
  }

  filterByCategory(category: string) {
    return this.getMeals<MealSummary>('filter.php', { c: category });
  }

  filterByArea(area: string) {
    return this.getAreas().pipe(
      switchMap((areas) => {
        const country = areas.find((entry) => entry.value === area)?.country;
        return this.getMeals<MealSummary>('filter.php', { a: country || area });
      }),
    );
  }

  getMeal(id: string) {
    return this.getMeals<Meal>('lookup.php', { i: id }).pipe(
      map((meals) => meals[0] ?? null),
    );
  }

  search({
    q,
    mode,
    category,
    area,
  }: SearchCriteria): Observable<MealSummary[]> {
    const requests: Observable<MealSummary[]>[] = [];

    if (q && mode === 'name') requests.push(this.searchByName(q));
    if (q && mode === 'ingredient') requests.push(this.filterByIngredient(q));
    if (q && mode === 'letter') requests.push(this.searchByLetter(q));
    if (category) requests.push(this.filterByCategory(category));
    if (area) requests.push(this.filterByArea(area));

    if (!requests.length) return of([]);

    return forkJoin(requests).pipe(
      map(([first, ...otherResults]) => {
        const indexedResults = otherResults.map(
          (meals) => new Map(meals.map((meal) => [meal.idMeal, meal])),
        );

        return first.flatMap((meal) => {
          const matches = indexedResults.map((result) =>
            result.get(meal.idMeal),
          );
          if (matches.some((match) => !match)) return [];

          return [
            {
              ...meal,
              strCategory: meal.strCategory || category,
              strArea:
                meal.strArea ||
                matches.find((match) => match?.strArea)?.strArea,
              strCountry:
                meal.strCountry ||
                matches.find((match) => match?.strCountry)?.strCountry ||
                area,
            },
          ];
        });
      }),
    );
  }

  private getMeals<T>(
    endpoint: string,
    params: Record<string, string>,
  ): Observable<T[]> {
    return this.http
      .get<MealResponse<T>>(apiUrl + endpoint, { params, timeout: 10000 })
      .pipe(map((response) => response.meals ?? []));
  }
}
