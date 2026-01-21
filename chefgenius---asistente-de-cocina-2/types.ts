export interface IngredientQty {
  item: string;
  qty1: string; // Quantity for 1 person
  qty2: string; // Quantity for 2 people
  qty3: string; // Quantity for 3 people
}

export interface Recipe {
  id: string;
  name: string;
  description: string;
  category: string; // New field from PRD requirements
  ingredients: IngredientQty[];
  prepTime: string;
  cookTime: string;
  steps: string[];
  sides: string[];
  drinks: string[];
  tips: string[];
  savedAt?: string;
}

export interface AppState {
  view: 'search' | 'list' | 'detail' | 'favorites';
  inputIngredients: string[];
  generatedRecipes: Recipe[];
  selectedRecipe: Recipe | null;
  favorites: Recipe[];
  loading: boolean;
  error: string | null;
  servings: 1 | 2 | 3;
}

export interface TimerState {
  isActive: boolean;
  timeLeft: number; // in seconds
  initialTime: number;
  label: string;
}