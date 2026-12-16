export interface Product {
  id: number;
  title: string;
  price: number;
}

export interface CartItem {
  id: number;
  title: string;
  price: number;
  qty: number;
}

export type Theme = "light" | "dark" | "system";

export interface ThemeContextType {
  theme: Theme;
  toggleTheme: () => void;
}
