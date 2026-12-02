import { inject } from '@angular/core';
import { ResolveFn } from '@angular/router';
import { filter, of } from 'rxjs';
import { LoadState, loadState } from '../../core/load-state';
import { Meal } from '../../core/meal.models';
import { MealService } from '../../core/meal.service';

export const mealResolver: ResolveFn<LoadState<Meal | null>> = (route) => {
  const id = route.paramMap.get('id') ?? '';
  if (!/^\d+$/.test(id)) return of({ status: 'ready', data: null });

  return inject(MealService)
    .getMeal(id)
    .pipe(
      loadState(),
      filter((state) => state.status !== 'loading'),
    );
};
