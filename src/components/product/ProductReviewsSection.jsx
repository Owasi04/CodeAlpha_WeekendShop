import { Progress } from '@heroui/react';
import { CheckCircle2, MessageSquare } from 'lucide-react';
import { getRatingInfo } from '../../utils/marketplace';
import StarRating from '../StarRating';

export default function ProductReviewsSection({ product }) {
  const reviews = Array.isArray(product?.reviews) ? product.reviews : [];
  const { hasRating, ratingValue, reviewCount } = getRatingInfo(product);

  const starCounts = [5, 4, 3, 2, 1].map((star) => {
    const count = reviews.filter((r) => Math.round(Number(r.rating)) === star).length;
    const pct = reviews.length > 0 ? Math.round((count / reviews.length) * 100) : 0;
    return { star, count, pct };
  });

  return (
    <section
      aria-labelledby="reviews-heading"
      className="bg-content1 border border-divider rounded-xl p-5 sm:p-6 space-y-6"
    >
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-divider pb-4">
        <div>
          <h2 id="reviews-heading" className="text-lg sm:text-xl font-extrabold text-foreground">
            Customer Reviews &amp; Ratings
          </h2>
          <p className="text-xs text-default-500">
            Verified marketplace buyer feedback for {product.name}
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
        {/* Summary & Breakdown */}
        <div className="lg:col-span-4 space-y-4 bg-content2/50 border border-divider rounded-xl p-4">
          <div className="flex items-baseline gap-2">
            <span className="text-3xl font-extrabold text-foreground tabular-nums">
              {hasRating ? ratingValue.toFixed(1) : 'New'}
            </span>
            {hasRating && <span className="text-sm text-default-500">out of 5</span>}
          </div>

          {hasRating && (
            <div className="flex items-center gap-2">
              <StarRating rating={ratingValue} size="md" />
              <span className="text-xs text-default-500 tabular-nums">
                {reviewCount} {reviewCount === 1 ? 'rating' : 'ratings'}
              </span>
            </div>
          )}

          {reviews.length > 0 ? (
            <div className="space-y-2 pt-1">
              {starCounts.map((row) => (
                <div key={row.star} className="flex items-center gap-2.5 text-xs">
                  <span className="w-10 font-medium text-default-700 tabular-nums shrink-0">
                    {row.star} star
                  </span>
                  <Progress
                    aria-label={`${row.star} star percentage`}
                    size="sm"
                    value={row.pct}
                    color="secondary"
                    className="flex-1"
                  />
                  <span className="w-9 text-right text-default-500 tabular-nums">{row.pct}%</span>
                </div>
              ))}
            </div>
          ) : (
            <p className="text-xs text-default-500">
              No written reviews yet. Be the first verified buyer to share feedback.
            </p>
          )}
        </div>

        {/* Individual Review Cards */}
        <div className="lg:col-span-8 space-y-3">
          {reviews.length === 0 ? (
            <div className="border border-dashed border-divider rounded-xl p-8 text-center space-y-2">
              <MessageSquare className="w-8 h-8 mx-auto text-default-300" />
              <p className="text-sm font-semibold text-foreground">No reviews posted yet</p>
              <p className="text-xs text-default-500">
                This item is covered by our 30-day return guarantee and verified seller standards.
              </p>
            </div>
          ) : (
            reviews.map((review, idx) => (
              <article
                key={idx}
                className="border border-divider rounded-xl p-4 bg-content1 space-y-2"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="inline-flex h-7 w-7 items-center justify-center rounded-full bg-primary/10 text-primary text-xs font-bold">
                      {(review.reviewerName || 'U').charAt(0).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-xs font-bold text-foreground">
                        {review.reviewerName || 'Verified Buyer'}
                      </p>
                      <p className="text-[11px] text-emerald-700 dark:text-emerald-400 inline-flex items-center gap-1 font-medium">
                        <CheckCircle2 className="w-3 h-3" /> Verified Purchase
                      </p>
                    </div>
                  </div>

                  {review.date && (
                    <span className="text-[11px] text-default-400">
                      {new Date(review.date).toLocaleDateString(undefined, {
                        dateStyle: 'medium'
                      })}
                    </span>
                  )}
                </div>

                <StarRating rating={Number(review.rating) || 5} />
                <p className="text-sm text-default-700 leading-relaxed">{review.comment}</p>
              </article>
            ))
          )}
        </div>
      </div>
    </section>
  );
}
