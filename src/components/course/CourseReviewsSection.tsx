import React, { useEffect, useMemo, useState } from 'react';
import { MessageSquare, Star } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import { httpClient } from '../../services/api/httpClient';

export interface CourseReview {
  id: string;
  courseId: string;
  authorName: string;
  authorRole: string;
  rating: number;
  comment: string;
  createdAtLabel: string;
}

interface CourseReviewsSectionProps {
  courseId: string;
  baseRating: number;
  baseReviewCount: number;
}

export const CourseReviewsSection: React.FC<CourseReviewsSectionProps> = ({
  courseId,
  baseRating,
  baseReviewCount,
}) => {
  const { user } = useAuth();
  const { showToast } = useToast();

  const [reviews, setReviews] = useState<CourseReview[]>([]);
  const [selectedStars, setSelectedStars] = useState(5);
  const [hoverStars, setHoverStars] = useState(0);
  const [comment, setComment] = useState('');

  useEffect(() => {
    httpClient
      .get<CourseReview[]>(`/learning/courses/${courseId}/reviews`)
      .then(({ data }) => setReviews(data))
      .catch(() => setReviews([]));
  }, [courseId]);

  const stats = useMemo(() => {
    if (reviews.length === 0) {
      return { avg: baseRating, total: baseReviewCount };
    }
    const sum = reviews.reduce((s, r) => s + r.rating, 0);
    const avg = Number(((baseRating * 4 + sum) / (4 + reviews.length)).toFixed(1));
    return { avg, total: baseReviewCount + reviews.length };
  }, [reviews, baseRating, baseReviewCount]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = comment.trim();
    if (!trimmed) return;
    if (!user) {
      showToast('Please sign in to post a rating and review.', 'error');
      return;
    }
    try {
      const { data: created } = await httpClient.post<CourseReview>(
        `/learning/courses/${courseId}/reviews`,
        {
          rating: selectedStars,
          comment: trimmed,
        }
      );
      setReviews((prev) => [created, ...prev]);
      setComment('');
      setSelectedStars(5);
      showToast('Thank you! Your rating and review have been posted.');
    } catch {
      showToast('Unable to submit review right now.', 'error');
    }
  };

  return (
    <section className="rounded-md border border-light-surface-container bg-light-surface-container-lowest p-6 shadow-sm flex flex-col gap-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-light-surface-container pb-4">
        <div>
          <h2 className="font-headline text-headline-md text-light-on-surface">
            Ratings &amp; Learner Reviews
          </h2>
          <p className="font-body text-body-sm text-light-on-surface-variant mt-0.5">
            Verified feedback from course participants
          </p>
        </div>

        <div className="flex items-center gap-3 rounded-md border border-light-surface-container bg-light-surface px-4 py-2.5">
          <span className="font-headline text-headline-md tabular-nums text-light-on-surface">
            {stats.avg}
          </span>
          <div>
            <div className="flex items-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star
                  key={star}
                  className={`h-4 w-4 ${
                    star <= Math.round(stats.avg)
                      ? 'fill-warning text-warning'
                      : 'text-light-outline-variant'
                  }`}
                />
              ))}
            </div>
            <p className="font-body text-[11px] text-light-on-surface-variant">
              {stats.total.toLocaleString()} ratings
            </p>
          </div>
        </div>
      </div>

      {/* Interactive Rating & Comment Form */}
      <form
        onSubmit={handleSubmit}
        className="rounded-md border border-light-surface-container bg-light-surface p-4 sm:p-5 flex flex-col gap-3"
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="font-label text-label-lg text-light-on-surface">
            Rate &amp; Review this Course
          </span>
          <div className="flex items-center gap-1" role="group" aria-label="Star rating">
            {[1, 2, 3, 4, 5].map((star) => {
              const active = star <= (hoverStars || selectedStars);
              return (
                <button
                  key={star}
                  type="button"
                  onClick={() => setSelectedStars(star)}
                  onMouseEnter={() => setHoverStars(star)}
                  onMouseLeave={() => setHoverStars(0)}
                  aria-label={`Rate ${star} stars`}
                  className="p-0.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-5 w-5 ${
                      active ? 'fill-warning text-warning' : 'text-light-outline-variant'
                    }`}
                  />
                </button>
              );
            })}
            <span className="ml-2 font-mono text-mono-md text-light-on-surface-variant">
              {selectedStars}/5
            </span>
          </div>
        </div>

        <textarea
          rows={3}
          required
          value={comment}
          onChange={(e) => setComment(e.target.value)}
          placeholder="Share how this course helped you or leave feedback for other learners..."
          className="w-full rounded border border-light-outline-variant bg-light-surface-container-lowest px-3.5 py-2.5 font-body text-body-md text-light-on-surface focus:border-light-primary focus:outline-none"
        />

        <div className="flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded bg-light-primary px-4 py-2 font-label text-label-lg text-light-on-primary hover:bg-primary-800 transition-colors"
          >
            <MessageSquare className="h-4 w-4" />
            <span>Post Review</span>
          </button>
        </div>
      </form>

      {/* Reviews List */}
      {reviews.length === 0 ? (
        <p className="font-body text-body-sm text-light-on-surface-variant">
          No written reviews yet. Be the first to rate and comment above!
        </p>
      ) : (
        <div className="flex flex-col gap-3">
          {reviews.map((rev) => (
            <article
              key={rev.id}
              className="rounded border border-light-surface-container bg-light-surface p-4 flex flex-col gap-2"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-2">
                  <span className="font-title text-title-sm text-light-on-surface">
                    {rev.authorName}
                  </span>
                  <span className="rounded-full bg-light-primary-container/60 px-2 py-0.5 font-label text-[11px] text-light-primary">
                    {rev.authorRole}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`h-3.5 w-3.5 ${
                          s <= rev.rating
                            ? 'fill-warning text-warning'
                            : 'text-light-outline-variant'
                        }`}
                      />
                    ))}
                  </div>
                  <span className="font-mono text-[11px] text-light-outline">
                    {rev.createdAtLabel}
                  </span>
                </div>
              </div>
              <p className="font-body text-body-sm text-light-on-surface-variant">{rev.comment}</p>
            </article>
          ))}
        </div>
      )}
    </section>
  );
};
