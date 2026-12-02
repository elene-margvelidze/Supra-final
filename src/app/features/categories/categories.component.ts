import { Component, inject } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { Subject, startWith, switchMap } from 'rxjs';
import { loadState } from '../../core/load-state';
import { MealService } from '../../core/meal.service';
import { CategoryCardComponent } from '../../shared/category-card/category-card.component';
import { StatusComponent } from '../../shared/status/status.component';

@Component({
  imports: [CategoryCardComponent, StatusComponent],
  templateUrl: './categories.component.html',
})
export class CategoriesComponent {
  private readonly meals = inject(MealService);
  protected readonly refresh = new Subject<void>();
  protected readonly categories = toSignal(
    this.refresh.pipe(
      startWith(undefined),
      switchMap(() => this.meals.getCategories().pipe(loadState())),
    ),
    { requireSync: true },
  );
}
