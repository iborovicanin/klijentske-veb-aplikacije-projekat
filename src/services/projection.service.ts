import { ProjectionModel } from '../models/projection.model';

export class ProjectionService {
  // Pravimo niz projekcija kao statičku listu (hardkodovano)
  private static baseProjections: ProjectionModel[] = [
    { id: 1, movieId: 1, projectionDate: '2025-07-02', projectionTime: '18:30', ticketPrice: 500, },
    { id: 2, movieId: 1, projectionDate: '2025-07-02', projectionTime: '21:00', ticketPrice: 600, },
    { id: 3, movieId: 2, projectionDate: '2025-07-03', projectionTime: '20:00', ticketPrice: 550, },
  ];

  // Generate projections for all movies dynamically
  private static generateProjectionsForMovie(movieId: number): ProjectionModel[] {
    const baseTimes = ['18:30', '21:00', '15:00', '20:30'];
    const basePrices = [450, 500, 550, 600];
    const projections: ProjectionModel[] = [];
    
    // Generate 2-3 random projections per movie
    const numProjections = Math.floor(Math.random() * 2) + 2; // 2-3 projections
    
    for (let i = 0; i < numProjections; i++) {
      const baseDate = new Date('2025-07-01');
      baseDate.setDate(baseDate.getDate() + Math.floor(Math.random() * 30)); // Random date within 30 days
      
      projections.push({
        id: movieId * 100 + i + 1, // Ensure unique IDs
        movieId: movieId,
        projectionDate: baseDate.toISOString().split('T')[0], // YYYY-MM-DD format
        projectionTime: baseTimes[Math.floor(Math.random() * baseTimes.length)],
        ticketPrice: basePrices[Math.floor(Math.random() * basePrices.length)]
      });
    }
    
    return projections;
  }

  static projections: ProjectionModel[] = [];

  // Initialize projections for given movie IDs
  static initializeProjectionsForMovies(movieIds: number[]): void {
    // Start with base projections
    this.projections = [...this.baseProjections];
    
    // Generate projections for all movies not already covered
    movieIds.forEach(movieId => {
      const existingProjections = this.projections.filter(p => p.movieId === movieId);
      if (existingProjections.length === 0) {
        const newProjections = this.generateProjectionsForMovie(movieId);
        this.projections.push(...newProjections);
      }
    });
  }

  // Vrati sve projekcije (bez parametra)
  static getProjections(): ProjectionModel[] {
    return this.projections;
  }

  // Vrati samo projekcije za dati film
  static getProjectionsForMovie(movieId: number): ProjectionModel[] {
    return this.projections.filter(p => p.movieId === movieId);
  }

  // Vrati projekciju po id-ju
  static getProjectionById(id: number): ProjectionModel | undefined {
    return this.projections.find(p => p.id === id);
  }
}
