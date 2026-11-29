'use client';

import React, { useState } from 'react';
import { Star } from 'lucide-react';

export default function RatingStars({ rating = 5, interactive = false, onChange, size = 'sm' }) {
  const [hoverRating, setHoverRating] = useState(0);

  const starSizes = {
    xs: 'w-3.5 h-3.5',
    sm: 'w-4 h-4',
    md: 'w-5 h-5',
    lg: 'w-6 h-6',
  };

  const currentSize = starSizes[size] || starSizes.sm;

  return (
    <div className="flex items-center gap-0.5">
      {[1, 2, 3, 4, 5].map((starValue) => {
        const activeVal = hoverRating || rating;
        const isFilled = activeVal >= starValue;

        return (
          <button
            key={starValue}
            type="button"
            disabled={!interactive}
            onClick={() => interactive && onChange && onChange(starValue)}
            onMouseEnter={() => interactive && setHoverRating(starValue)}
            onMouseLeave={() => interactive && setHoverRating(0)}
            className={`${
              interactive ? 'cursor-pointer transform hover:scale-110 transition-transform' : 'cursor-default'
            } text-amber-400 p-0.5 focus:outline-none`}
            aria-label={`${starValue} star`}
          >
            <Star
              className={`${currentSize} ${
                isFilled ? 'fill-amber-400 text-amber-400' : 'text-stone-300'
              }`}
            />
          </button>
        );
      })}
    </div>
  );
}
