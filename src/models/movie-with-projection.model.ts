import { MovieModel } from './movie.model';

export interface MovieWithProjection extends MovieModel {
  projectionDate?: string;
  projectionTime?: string;
  ticketPrice?: number;
}
