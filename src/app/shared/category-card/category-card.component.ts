import { Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Category } from '../../core/meal.models';
import { FoodImageComponent } from '../food-image/food-image.component';

@Component({
  selector: 'app-category-card',
  imports: [RouterLink, FoodImageComponent],
  template: `
    <a
      class="category-card"
      routerLink="/search"
      [queryParams]="{ c: category().strCategory }"
    >
      <app-food-image [src]="category().strCategoryThumb" />
      <span>{{ category().strCategory }}</span>
    </a>
  `,
  styles: `
    :host {
      display: block;
    }
    .category-card {
      height: 100%;
      display: grid;
      justify-items: center;
      align-content: center;
      gap: 8px;
      padding: 13px 8px;
      background: var(--surface);
      border: 1px solid var(--border);
      border-radius: var(--radius);
      color: var(--text);
      text-align: center;
      text-decoration: none;
      font-size: 0.85rem;
      font-weight: 700;
      overflow-wrap: anywhere;
    }
    .category-card:hover {
      border-color: var(--accent);
    }
    app-food-image {
      width: min(92px, 100%);
      aspect-ratio: 4 / 3;
      border-radius: var(--radius-small);
      --image-fit: contain;
    }
  `,
})
export class CategoryCardComponent {
  readonly category = input.required<Category>();
}
