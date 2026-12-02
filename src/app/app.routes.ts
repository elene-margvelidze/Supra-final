import { Routes } from '@angular/router';
import { mealResolver } from './features/meal-details/meal.resolver';

export const routes: Routes = [
  {
    path: '',
    pathMatch: 'full',
    title: 'Supra — რეცეპტები',
    loadComponent: () =>
      import('./features/home/home.component').then(
        (page) => page.HomeComponent,
      ),
  },
  {
    path: 'search',
    title: 'რეცეპტების ძიება | Supra',
    loadComponent: () =>
      import('./features/search/search.component').then(
        (page) => page.SearchComponent,
      ),
  },
  {
    path: 'categories',
    title: 'კატეგორიები | Supra',
    loadComponent: () =>
      import('./features/categories/categories.component').then(
        (page) => page.CategoriesComponent,
      ),
  },
  {
    path: 'meal/:id',
    title: 'რეცეპტი | Supra',
    resolve: { meal: mealResolver },
    loadComponent: () =>
      import('./features/meal-details/meal-details.component').then(
        (page) => page.MealDetailsComponent,
      ),
  },
  {
    path: 'favorites',
    title: 'ჩემი ფავორიტები | Supra',
    loadComponent: () =>
      import('./features/favorites/favorites.component').then(
        (page) => page.FavoritesComponent,
      ),
  },
];
