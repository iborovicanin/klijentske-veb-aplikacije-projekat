export interface SearchFilters {
  title: string;
  genre: string;
  actor: string;
  fromDate: Date | null;
  toDate: Date | null;
  minPrice: number | null;
  maxPrice: number | null;
  minRating: number | null;
  maxRating: number | null;
}