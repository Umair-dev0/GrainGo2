import React, { useEffect, useState } from 'react';
import { Star, MessageSquare, Send } from 'lucide-react';
import { supplierApi } from '../../utils/api';
import type { ReviewItem } from '../../types/graingo';
import { LedgerCard, EmptyState } from '../shared/GrainGoPrimitives';

const ReviewsList: React.FC = () => {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [busyId, setBusyId] = useState<string | null>(null);

  const loadReviews = async () => {
    setLoading(true);
    try {
      const res = await supplierApi.get<ReviewItem[]>('/reviews/my-reviews');
      setReviews(Array.isArray(res.data) ? res.data : []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, []);

  const handleReply = async (reviewId: string) => {
    const reply = (replyDrafts[reviewId] || '').trim();
    if (!reply) return;
    setBusyId(reviewId);
    try {
      await supplierApi.put(`/reviews/${reviewId}/reply`, { reply });
      setReplyDrafts((prev) => ({ ...prev, [reviewId]: '' }));
      await loadReviews();
    } finally {
      setBusyId(null);
    }
  };

  return (
    <div className="space-y-5">
      <div>
        <p className="text-xs font-bold uppercase tracking-wider text-secondary">
          Neighbourhood Trust
        </p>
        <h1 className="font-display font-bold text-2xl sm:text-3xl text-on-surface">
          Customer Reviews
        </h1>
      </div>

      <LedgerCard title={`Mill Feedback (${reviews.length})`}>
        {loading ? (
          <p className="text-xs text-on-surface-variant py-6 text-center">Loading reviews...</p>
        ) : reviews.length === 0 ? (
          <EmptyState
            icon={<MessageSquare className="w-6 h-6" />}
            title="No reviews yet"
            description="Household reviews about your flour texture, grain cleaning, and service will appear here."
          />
        ) : (
          <div className="divide-y divide-outline-variant">
            {reviews.map((rev) => (
              <div key={rev._id} className="py-4 first:pt-0 last:pb-0 space-y-2.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-display font-bold text-sm text-on-surface">
                    {rev.customer?.name || 'Household Member'}
                  </span>
                  <span className="inline-flex items-center gap-1 font-mono-tabular text-xs font-bold text-secondary">
                    <Star className="w-3.5 h-3.5 fill-secondary" />
                    {rev.rating}/5
                  </span>
                </div>

                {rev.comment && (
                  <p className="text-xs text-on-surface-variant">{rev.comment}</p>
                )}

                {rev.reply ? (
                  <div className="p-3 rounded bg-surface-container-low border border-outline-variant text-xs text-primary">
                    <strong>Your Reply:</strong> {rev.reply}
                  </div>
                ) : (
                  <div className="flex gap-2">
                    <input
                      type="text"
                      value={replyDrafts[rev._id] || ''}
                      onChange={(e) =>
                        setReplyDrafts((prev) => ({ ...prev, [rev._id]: e.target.value }))
                      }
                      placeholder="Write a warm reply to this neighbour..."
                      className="flex-1 px-3 py-1.5 rounded border border-outline bg-surface-container-lowest text-xs"
                    />
                    <button
                      type="button"
                      disabled={busyId === rev._id}
                      onClick={() => handleReply(rev._id)}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded bg-primary text-on-primary text-xs font-bold cursor-pointer"
                    >
                      <Send className="w-3.5 h-3.5" />
                      Reply
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}
      </LedgerCard>
    </div>
  );
};

export default ReviewsList;
