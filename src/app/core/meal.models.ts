export interface MealSummary {
  idMeal: string;
  strMeal: string;
  strMealThumb?: string | null;
  strCategory?: string | null;
  strArea?: string | null;
  strCountry?: string | null;
}

export type IngredientSlot =
  | 1
  | 2
  | 3
  | 4
  | 5
  | 6
  | 7
  | 8
  | 9
  | 10
  | 11
  | 12
  | 13
  | 14
  | 15
  | 16
  | 17
  | 18
  | 19
  | 20;

export interface Meal
  extends
    MealSummary,
    Partial<
      Record<
        `strIngredient${IngredientSlot}` | `strMeasure${IngredientSlot}`,
        string | null
      >
    > {
  strInstructions?: string | null;
  strTags?: string | null;
  strSource?: string | null;
}

export interface Category {
  idCategory: string;
  strCategory: string;
  strCategoryThumb?: string | null;
}

export interface Area {
  strArea: string;
  strCountry?: string | null;
}

export interface AreaOption {
  value: string;
  label: string;
  country?: string | null;
}

export interface Ingredient {
  name: string;
  measure: string;
}

export interface MealResponse<T> {
  meals: T[] | null;
}

export interface CategoryResponse {
  categories: Category[] | null;
}

export type SearchMode = 'name' | 'ingredient' | 'letter';

export interface SearchQuery {
  q: string;
  mode: SearchMode;
}

export interface SearchCriteria extends SearchQuery {
  category: string;
  area: string;
}
