import { Component } from '@angular/core';
import { MovieModel } from 'src/models/movie.model';
import { ProjectionModel } from 'src/models/projection.model';
import { MatTableModule } from '@angular/material/table';
import { NgFor, NgIf } from '@angular/common';
import { MovieService } from '../../services/movie.service';
import { ProjectionService } from '../../services/projection.service';
import { MatButtonModule } from '@angular/material/button';
import { RouterLink } from '@angular/router';
import { MatInputModule } from '@angular/material/input';
import { MatFormFieldModule } from '@angular/material/form-field';
import { FormsModule } from '@angular/forms';
import { MatCardModule } from '@angular/material/card';
import { MatSelectModule } from '@angular/material/select';
import { MatDatepickerModule } from '@angular/material/datepicker';
import { MatNativeDateModule } from '@angular/material/core';
import { CommonModule} from '@angular/common';

interface SearchFilters {
  title: string;
  genre: string;
  actor: string;
  fromDate: Date | null;
  toDate: Date | null;
}

interface MovieWithProjection extends MovieModel {
  projectionDate?: string;
  projectionTime?: string;
  ticketPrice?: number;
}


@Component({
  selector: 'app-search',
  imports: [
    MatTableModule,
    NgIf,
    NgFor,
    MatButtonModule,
    RouterLink,
    MatInputModule,
    MatFormFieldModule,
    FormsModule,
    MatCardModule,
    MatSelectModule,
    MatDatepickerModule,
    MatNativeDateModule,
    CommonModule
  ],
  templateUrl: './search.component.html',
  styleUrl: './search.component.css'
})
export class SearchComponent {
  displayedColumns: string[] =['movieId', 'originalTitle', 'genre', 'runTime', 'actors', 'director',
    'startedAt', 'projectionDate', 'projectionTime', 'ticketPrice', 'actions']
  dataSource: MovieWithProjection[] | null = null;
  filteredDataSource: MovieWithProjection[] | null = null;
  availableGenres: string[] = [];

  searchFilters: SearchFilters = {
    title: '',
    genre: '',
    actor: '',
    fromDate: null,
    toDate: null
  };

  public constructor() {
    MovieService.getMovies(0, 50) // Get more movies for better search results
    .then(rsp => {
      console.log('Movies fetched:', rsp.data.length, rsp.data);
      
      // Get all projections
      const projections = ProjectionService.getProjections();
      
      // Combine movies with their first available projection
      this.dataSource = rsp.data.map(movie => {
        const movieProjection = projections.find(p => p.movieId === movie.movieId);
        return {
          ...movie,
          projectionDate: movieProjection?.projectionDate,
          projectionTime: movieProjection?.projectionTime,
          ticketPrice: movieProjection?.ticketPrice
        } as MovieWithProjection;
      });
      
      this.filteredDataSource = this.dataSource;
      this.extractAvailableGenres();
    });
  }

  private extractAvailableGenres(): void {
    if (!this.dataSource) return;
    
    const genresSet = new Set<string>();
    this.dataSource.forEach(movie => {
      movie.movieGenres.forEach(mg => {
        genresSet.add(mg.genre.name);
      });
    });
    
    this.availableGenres = Array.from(genresSet).sort();
  }

  onSearch(): void {
    if (!this.dataSource) return;
    
    this.filteredDataSource = this.dataSource.filter(movie => {
      // Title filter
      const titleMatch = !this.searchFilters.title || 
        movie.originalTitle.toLowerCase().includes(this.searchFilters.title.toLowerCase()) ||
        movie.title.toLowerCase().includes(this.searchFilters.title.toLowerCase());

      // Genre filter
      const genreMatch = !this.searchFilters.genre || 
        movie.movieGenres.some(mg => mg.genre.name === this.searchFilters.genre);

      // Actor filter
      const actorMatch = !this.searchFilters.actor || 
        movie.movieActors.some(ma => 
          ma.actor.name.toLowerCase().includes(this.searchFilters.actor.toLowerCase())
        );

      // Date filters
      let dateMatch = true;
      if (this.searchFilters.fromDate || this.searchFilters.toDate) {
        const movieDate = new Date(movie.startDate);
        
        if (this.searchFilters.fromDate) {
          dateMatch = dateMatch && movieDate >= this.searchFilters.fromDate;
        }
        
        if (this.searchFilters.toDate) {
          dateMatch = dateMatch && movieDate <= this.searchFilters.toDate;
        }
      }

      return titleMatch && genreMatch && actorMatch && dateMatch;
    });
  }

  clearSearch(): void {
    this.searchFilters = {
      title: '',
      genre: '',
      actor: '',
      fromDate: null,
      toDate: null
    };
    this.filteredDataSource = this.dataSource;
  }
}
