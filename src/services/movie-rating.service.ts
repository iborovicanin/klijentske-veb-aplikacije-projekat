import { MovieModel } from '../models/movie.model';
import { UserService } from './user.service';

export class MovieRatingService {
  private static readonly STORAGE_KEY = 'movieBaseRatings';
  
  /**
   * Get stored base ratings from localStorage
   */
  private static getStoredBaseRatings(): Record<number, number> {
    const stored = localStorage.getItem(this.STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  }
  
  /**
   * Store base ratings to localStorage
   */
  private static storeBaseRatings(ratings: Record<number, number>): void {
    localStorage.setItem(this.STORAGE_KEY, JSON.stringify(ratings));
  }
  
  /**
   * Initialize random ratings for movies that don't have ratings yet
   */
  static initializeMovieRatings(movies: MovieModel[]): MovieModel[] {
    const storedRatings = this.getStoredBaseRatings();
    let hasNewRatings = false;
    
    const updatedMovies = movies.map(movie => {
      if (movie.averageRating === undefined) {
        // Check if we have a stored base rating for this movie
        if (storedRatings[movie.movieId]) {
          movie.averageRating = storedRatings[movie.movieId];
        } else {
          // Generate random rating between 2.5 and 5.0 (more realistic distribution)
          const newRating = Math.round((Math.random() * 2.5 + 2.5) * 10) / 10;
          movie.averageRating = newRating;
          storedRatings[movie.movieId] = newRating;
          hasNewRatings = true;
        }
      }
      return movie;
    });
    
    // Save new ratings to localStorage if any were generated
    if (hasNewRatings) {
      this.storeBaseRatings(storedRatings);
    }
    
    return updatedMovies;
  }

  /**
   * Calculate the average rating for a movie including user ratings
   */
  static calculateMovieRating(movieId: number, baseRating?: number): number {
    const users = UserService.retrieveUsers();
    const userRatings: number[] = [];

    // Collect all user ratings for this movie
    users.forEach(user => {
      user.orders.forEach(order => {
        if (order.movieId === movieId && order.rating !== null && order.status === 'paid') {
          userRatings.push(order.rating);
        }
      });
    });

    // Get the stored base rating if none provided
    let effectiveBaseRating = baseRating;
    if (!effectiveBaseRating) {
      const storedRatings = this.getStoredBaseRatings();
      effectiveBaseRating = storedRatings[movieId] || this.generateRandomRating();
      
      // Store the generated rating for consistency
      if (!storedRatings[movieId]) {
        storedRatings[movieId] = effectiveBaseRating;
        this.storeBaseRatings(storedRatings);
      }
    }

    if (userRatings.length === 0) {
      // Return base rating if no user ratings exist
      return effectiveBaseRating;
    }

    // Calculate weighted average
    // Base rating gets weight of 10 "votes", user ratings get weight of 1 each
    const baseWeight = 10;
    const userWeight = 1;
    
    const baseScore = effectiveBaseRating * baseWeight;
    const userScore = userRatings.reduce((sum, rating) => sum + rating, 0) * userWeight;
    const totalWeight = baseWeight + (userRatings.length * userWeight);
    
    const average = (baseScore + userScore) / totalWeight;
    return Math.round(average * 10) / 10; // Round to 1 decimal place
  }

  /**
   * Update all movies with calculated ratings
   */
  static updateMovieRatings(movies: MovieModel[]): MovieModel[] {
    return movies.map(movie => ({
      ...movie,
      averageRating: this.calculateMovieRating(movie.movieId, movie.averageRating)
    }));
  }

  /**
   * Generate a random rating (used for initial movie ratings)
   */
  private static generateRandomRating(): number {
    return Math.round((Math.random() * 2.5 + 2.5) * 10) / 10;
  }

  /**
   * Get rating distribution text
   */
  static getRatingText(rating: number): string {
    if (rating >= 4.5) return 'Excellent';
    if (rating >= 4.0) return 'Very Good';
    if (rating >= 3.5) return 'Good';
    if (rating >= 3.0) return 'Fair';
    if (rating >= 2.0) return 'Poor';
    return 'Very Poor';
  }

  /**
   * Filter movies by rating range
   */
  static filterMoviesByRating(movies: MovieModel[], minRating?: number, maxRating?: number): MovieModel[] {
    if (!minRating && !maxRating) return movies;

    return movies.filter(movie => {
      const rating = movie.averageRating || 0;
      const meetsMin = !minRating || rating >= minRating;
      const meetsMax = !maxRating || rating <= maxRating;
      return meetsMin && meetsMax;
    });
  }
}
