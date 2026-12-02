import { Component, inject, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { FavoritesService } from '../../core/favorites.service';
import { MealSummary } from '../../core/meal.models';
import { FoodImageComponent } from '../food-image/food-image.component';

@Component({
  selector: 'app-recipe-card',
  imports: [RouterLink, FoodImageComponent],
  templateUrl: './recipe-card.component.html',
  styleUrl: './recipe-card.component.css',
})
export class RecipeCardComponent {
  readonly meal = input.required<MealSummary>();
  readonly showFavorite = input(true);
  protected readonly favorites = inject(FavoritesService);
}
