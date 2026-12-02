import {
  Observable,
  OperatorFunction,
  catchError,
  map,
  of,
  startWith,
} from 'rxjs';

export type LoadState<T> =
  { status: 'loading' } | { status: 'ready'; data: T } | { status: 'error' };

export function loadState<T>(): OperatorFunction<T, LoadState<T>> {
  return (source: Observable<T>) =>
    source.pipe(
      map((data): LoadState<T> => ({ status: 'ready', data })),
      catchError(() => of<LoadState<T>>({ status: 'error' })),
      startWith<LoadState<T>>({ status: 'loading' }),
    );
}
