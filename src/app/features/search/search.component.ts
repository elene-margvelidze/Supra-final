import { Component, computed, inject, signal } from '@angular/core';
import { takeUntilDestroyed, toSignal } from '@angular/core/rxjs-interop';
import { ActivatedRoute, ParamMap, Router } from '@angular/router';
import {
  Subject,
  combineLatest,
  debounceTime,
  distinctUntilChanged,
  map,
  startWith,
  switchMap,
} from 'rxjs';
import { loadState } from '../../core/load-state';
import { SearchCriteria, SearchQuery } from '../../core/meal.models';
import { MealService } from '../../core/meal.service';
import { RecipeCardComponent } from '../../shared/recipe-card/recipe-card.component';
import { SearchFormComponent } from '../../shared/search-form/search-form.component';
import { StatusComponent } from '../../shared/status/status.component';

function readCriteria(params: ParamMap): SearchCriteria {
  const mode = params.get('mode');
  return {
    q: params.get('q')?.trim() ?? '',
    mode: mode === 'letter' || mode === 'ingredient' ? mode : 'name',
    category: params.get('c') ?? '',
    area: params.get('a') ?? '',
  };
}

@Component({
  imports: [RecipeCardComponent, SearchFormComponent, StatusComponent],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css',
})
export class SearchComponent {
  private readonly route = inject(ActivatedRoute);
  private readonly router = inject(Router);
  private readonly meals = inject(MealService);
  private readonly edits = new Subject<void>();
  private draft: SearchQuery | null = null;
  protected readonly retrySearch = new Subject<void>();
  protected readonly retryFilters = new Subject<void>();

  private readonly criteria$ = this.route.queryParamMap.pipe(
    map(readCriteria),
    distinctUntilChanged(
      (previous, next) =>
        previous.q === next.q &&
        previous.mode === next.mode &&
        previous.category === next.category &&
        previous.area === next.area,
    ),
  );

  protected readonly criteria = toSignal(this.criteria$, { requireSync: true });
  protected readonly query = computed(
    () => {
      const { q, mode } = this.criteria();
      return { q, mode };
    },
    { equal: (a, b) => a.q === b.q && a.mode === b.mode },
  );

  protected readonly invalidLetter = computed(() => {
    const { q, mode } = this.criteria();
    return mode === 'letter' && q.length > 0 && !/^[a-z]$/i.test(q);
  });

  protected readonly results = toSignal(
    combineLatest([
      this.criteria$,
      this.retrySearch.pipe(startWith(undefined)),
    ]).pipe(
      switchMap(([criteria]) =>
        this.meals
          .search(this.invalidLetter() ? { ...criteria, q: '' } : criteria)
          .pipe(loadState()),
      ),
    ),
    { requireSync: true },
  );

  protected readonly filters = toSignal(
    this.retryFilters.pipe(
      startWith(undefined),
      switchMap(() =>
        combineLatest([
          this.meals.getCategories().pipe(loadState()),
          this.meals.getAreas().pipe(loadState()),
        ]),
      ),
    ),
    { requireSync: true },
  );

  protected readonly sort = signal('asc');
  protected readonly sorted = computed(() => {
    const state = this.results();
    if (state.status !== 'ready') return [];
    const direction = this.sort() === 'desc' ? -1 : 1;
    return [...state.data].sort(
      (a, b) => direction * a.strMeal.localeCompare(b.strMeal, 'en'),
    );
  });

  constructor() {
    this.route.queryParamMap.pipe(takeUntilDestroyed()).subscribe(() => {
      this.draft = null;
    });
    this.edits.pipe(debounceTime(320), takeUntilDestroyed()).subscribe(() => {
      if (this.draft) this.applyQuery(this.draft, true);
    });
  }

  protected edit(query: SearchQuery | null): void {
    this.draft = query;
    this.edits.next();
  }

  protected applyQuery(query: SearchQuery, replaceUrl = false): void {
    this.navigate({}, replaceUrl, query);
  }

  protected toggleCategory(category: string): void {
    this.navigate({
      c: this.criteria().category === category ? null : category,
    });
  }

  protected setArea(area: string): void {
    this.navigate({ a: area || null });
  }

  protected clearFilters(): void {
    this.navigate({ c: null, a: null });
  }

  private navigate(
    params: Record<string, string | null>,
    replaceUrl = false,
    query = this.draft,
  ): void {
    this.draft = null;
    void this.router.navigate([], {
      relativeTo: this.route,
      queryParams: {
        ...(query
          ? {
              q: query.q || null,
              mode: query.mode === 'name' ? null : query.mode,
            }
          : {}),
        ...params,
      },
      queryParamsHandling: 'merge',
      replaceUrl,
      scroll: 'manual',
    });
  }
}
