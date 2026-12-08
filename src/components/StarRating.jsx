import { Star } from 'lucide-react';

export default function StarRating({ rating = 0, size = 'sm' }) {
  const filledCount = Math.round(Math.max(0, Math.min(5, rating)));
  const iconSize = size === 'md' ? 'w-4 h-4' : 'w-3.5 h-3.5';

  return (
    <span className="inline-flex items-center gap-0.5" aria-label={`${rating.toFixed(1)} out of 5 stars`}>
      {Array.from({ length: 5 }).map((_, idx) => {
        const active = idx < filledCount;
        return (
          <Star
            key={idx}
            className={`${iconSize} ${
              active ? 'fill-[#FF9900] text-[#FF9900]' : 'fill-default-200 text-default-300'
            }`}
          />
        );
      })}
    </span>
  );
}
