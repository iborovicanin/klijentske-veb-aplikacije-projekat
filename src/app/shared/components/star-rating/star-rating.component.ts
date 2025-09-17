import { Component, EventEmitter, Input, Output } from '@angular/core';
import { NgFor, NgIf } from '@angular/common';
import { trigger, state, style, transition, animate } from '@angular/animations';

@Component({
  selector: 'app-star-rating',
  imports: [NgFor, NgIf],
  templateUrl: './star-rating.component.html',
  styleUrl: './star-rating.component.css',
  animations: [
    trigger('starPulse', [
      state('in', style({ transform: 'scale(1)' })),
      transition('void => *', [
        style({ transform: 'scale(0.5)' }),
        animate('300ms ease-in', style({ transform: 'scale(1.2)' })),
        animate('200ms ease-out', style({ transform: 'scale(1)' }))
      ])
    ]),
    trigger('starGlow', [
      state('active', style({ 
        filter: 'drop-shadow(0 0 8px #ffd700) brightness(1.2)' 
      })),
      state('inactive', style({ 
        filter: 'none' 
      })),
      transition('inactive => active', animate('200ms ease-in')),
      transition('active => inactive', animate('200ms ease-out'))
    ])
  ]
})
export class StarRatingComponent {
  @Input() rating: number | null = null;
  @Input() readonly: boolean = false;
  @Input() size: 'small' | 'medium' | 'large' = 'medium';
  @Input() showText: boolean = true;
  @Output() ratingChange = new EventEmitter<number>();

  stars = [1, 2, 3, 4, 5];
  hoveredRating = 0;
  animatingStars = new Set<number>();

  getRatingText(): string {
    if (!this.rating || this.rating === 0) return 'Not rated';
    
    const roundedRating = Math.round(this.rating);
    const ratingTexts = ['', 'Poor', 'Fair', 'Good', 'Very Good', 'Excellent'];
    const ratingLabel = ratingTexts[roundedRating] || 'Unknown';
    
    return `${ratingLabel} (${this.rating}/5)`;
  }

  onStarClick(rating: number): void {
    if (this.readonly) return;
    
    this.animatingStars.add(rating);
    setTimeout(() => this.animatingStars.delete(rating), 500);
    
    this.ratingChange.emit(rating);
  }

  onStarHover(rating: number): void {
    if (this.readonly) return;
    this.hoveredRating = rating;
  }

  onStarsLeave(): void {
    if (this.readonly) return;
    this.hoveredRating = 0;
  }

  isStarFilled(star: number): boolean {
    const currentRating = this.hoveredRating || this.rating || 0;
    return star <= currentRating;
  }

  getStarClass(star: number): string {
    const baseClass = `star ${this.size}`;
    const isAnimating = this.animatingStars.has(star);
    const isFilled = this.isStarFilled(star);
    
    return `${baseClass} ${isFilled ? 'filled' : ''} ${isAnimating ? 'animating' : ''}`;
  }

  getStarState(star: number): string {
    return this.isStarFilled(star) ? 'active' : 'inactive';
  }
}
