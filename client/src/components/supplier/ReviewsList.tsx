import React, { useEffect, useState } from 'react';
import { MessageSquareReply, Star } from 'lucide-react';
import { publicApi, supplierApi } from '../../utils/api';
import type { ReviewItem } from '../../types/graingo';

interface ReviewsListProps {
  supplierId?: string;
  mode?: 'owner' | 'public';
}

const ReviewsList: React.FC<ReviewsListProps> = ({ supplierId, mode = 'owner' }) => {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [replyingId, setReplyingId] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');
  const [saving, setSaving] = useState(false);

  const loadReviews = async () => {
    try {
      const res =
        mode === 'public' && supplierId
          ? await publicApi.get(`/reviews/supplier/${supplierId}`)
          : await supplierApi.get('/reviews/my-reviews');
      setReviews(res.data || []);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadReviews();
  }, [supplierId, mode]);

  const submitReply = async (reviewId: string) => {
    if (!replyText.trim()) return;
    setSaving(true);
    try {
      const res = await supplierApi.put(`/reviews/${reviewId}/reply`, { reply: replyText.trim() });
      setReviews((prev) => prev.map((r) => (r._id === reviewId ? res.data : r)));
      setReplyingId(null);
      setReplyText('');
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <p className="text-sm text-on-surface-variant">Loading customer reviews...</p>;
  }

  if (reviews.length === 0) {
    return (
      <div className="p-6 rounded border border-outline-variant bg-surface-container-lowest text-sm text-on-surface-variant">
        No customer reviews yet for this Chakki.
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {mode === 'owner' && (
        <div>
          <h1 className="font-display font-bold text-2xl text-on-surface">Customer Reviews</h1>
          <p className="text-sm text-on-surface-variant mt-0.5">
            Feedback from neighbourhood households on your flour texture, cleanliness, and queue timing.
          </p>
        </div>
      )}

      <div className="divide-y divide-outline-variant rounded border border-outline-variant bg-surface-container-lowest">
        {reviews.map((rev) => (
          <div key={rev._id} className="p-5 space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2 text-sm">
                <span className="font-semibold text-on-surface">{rev.customer?.name || 'Customer'}</span>
                <span className="text-outline-variant">·</span>
                <span className="inline-flex items-center gap-1 font-mono-tabular font-bold text-secondary text-xs">
                  <Star className="w-3.5 h-3.5 fill-secondary text-secondary" />
                  {rev.rating.toFixed(1)}
                </span>
              </div>
              <span className="text-xs font-mono-tabular text-on-surface-variant">
                {new Date(rev.createdAt).toLocaleDateString()}
              </span>
            </div>

            {rev.comment && <p className="text-sm text-on-surface leading-relaxed">{rev.comment}</p>}

            {rev.reply && (
              <div className="p-3 rounded border border-outline-variant bg-surface-container-low text-xs text-on-surface-variant">
                <span className="font-bold text-primary">Chakki Owner Reply:</span> {rev.reply}
              </div>
            )}

            {mode === 'owner' && (
              <div className="pt-1">
                {replyingId === rev._id ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    <input
                      type="text"
                      value={replyText}
                      onChange={(e) => setReplyText(e.target.value)}
                      placeholder="Write a helpful reply..."
                      className="flex-1 px-3 py-1.5 rounded border border-outline-variant text-sm"
                    />
                    <button
                      type="button"
                      disabled={saving}
                      onClick={() => submitReply(rev._id)}
                      className="px-3.5 py-1.5 rounded bg-primary text-on-primary text-xs font-semibold cursor-pointer"
                    >
                      Send Reply
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyingId(null)}
                      className="px-3 py-1.5 rounded border border-outline-variant text-xs font-semibold cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setReplyingId(rev._id);
                      setReplyText(rev.reply || '');
                    }}
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-primary hover:underline cursor-pointer"
                  >
                    <MessageSquareReply className="w-3.5 h-3.5" />
                    {rev.reply ? 'Edit Reply' : 'Reply to Customer'}
                  </button>
                )}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
};

export default ReviewsList;
