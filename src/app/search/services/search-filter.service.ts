import { Injectable } from '@angular/core';
import { BehaviorSubject, Observable } from 'rxjs';
import { MovieWithProjection } from '../../../models/movie-with-projection.model';
import { SearchFilters } from '../../../models/search-filters.model';

@Injectable({
  providedIn: 'root'
})
export class SearchFilterService {
  private readonly initialFilters: SearchFilters = {
    title: '',
    genre: '',
    actor: '',
    fromDate: null,
    toDate: null,
    minPrice: null,
    maxPrice: null,
    minRating: null,
    maxRating: null
  };

  private filtersSubject = new BehaviorSubject<SearchFilters>(this.initialFilters);
  public filters$ = this.filtersSubject.asObservable();

  updateFilters(filters: SearchFilters): void {
    this.filtersSubject.next(filters);
  }

  clearFilters(): void {
    this.filtersSubject.next({ ...this.initialFilters });
  }

  getCurrentFilters(): SearchFilters {
    return this.filtersSubject.value;
  }

  filterMovies(movies: MovieWithProjection[], filters: SearchFilters): MovieWithProjection[] {
    return movies.filter(movie => {
      // Title filter
      const titleMatch = !filters.title || 
        movie.originalTitle.toLowerCase().includes(filters.title.toLowerCase()) ||
        movie.title.toLowerCase().includes(filters.title.toLowerCase());

      // Genre filter
      const genreMatch = !filters.genre || 
        movie.movieGenres.some(mg => mg.genre.name === filters.genre);

      // Actor filter
      const actorMatch = !filters.actor || 
        movie.movieActors.some(ma => 
          ma.actor.name.toLowerCase().includes(filters.actor.toLowerCase())
        );

      // Date filters
      let dateMatch = true;
      if (filters.fromDate || filters.toDate) {
        const movieDate = new Date(movie.startDate);
        
        if (filters.fromDate) {
          dateMatch = dateMatch && movieDate >= filters.fromDate;
        }
        
        if (filters.toDate) {
          dateMatch = dateMatch && movieDate <= filters.toDate;
        }
      }

      // Price filters
      let priceMatch = true;
      if (filters.minPrice !== null || filters.maxPrice !== null) {
        const ticketPrice = movie.ticketPrice;
        
        if (ticketPrice !== undefined && ticketPrice !== null) {
          if (filters.minPrice !== null) {
            priceMatch = priceMatch && ticketPrice >= filters.minPrice;
          }
          
          if (filters.maxPrice !== null) {
            priceMatch = priceMatch && ticketPrice <= filters.maxPrice;
          }
        } else {
          // If no ticket price is available, exclude from price-filtered results
          priceMatch = false;
        }
      }

      // Rating filters
      let ratingMatch = true;
      if (filters.minRating !== null || filters.maxRating !== null) {
        const movieRating = movie.averageRating;
        
        if (movieRating !== undefined && movieRating !== null) {
          if (filters.minRating !== null) {
            ratingMatch = ratingMatch && movieRating >= filters.minRating;
          }
          
          if (filters.maxRating !== null) {
            ratingMatch = ratingMatch && movieRating <= filters.maxRating;
          }
        } else {
          // If no rating is available, exclude from rating-filtered results
          ratingMatch = false;
        }
      }

      return titleMatch && genreMatch && actorMatch && dateMatch && priceMatch && ratingMatch;
    });
  }

  extractAvailableGenres(movies: MovieWithProjection[]): string[] {
    const genresSet = new Set<string>();
    movies.forEach(movie => {
      movie.movieGenres.forEach(mg => {
        genresSet.add(mg.genre.name);
      });
    });
    
    return Array.from(genresSet).sort();
  }
}
