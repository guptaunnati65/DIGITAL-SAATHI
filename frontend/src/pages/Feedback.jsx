import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Star, Send, MessageSquareHeart } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import Loading from '../components/Loading';
import EmptyState from '../components/EmptyState';
import { useAuth } from '../context/AuthContext';
import { requestService, feedbackService } from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const Feedback = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialRequestId = searchParams.get('requestId') || '';

  const [completedPendingFeedback, setCompletedPendingFeedback] = useState([]);
  const [feedbacks, setFeedbacks] = useState([]);
  const [selectedRequestId, setSelectedRequestId] = useState(initialRequestId);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const fbRes = await feedbackService.getMyFeedback({ limit: 30 });
      setFeedbacks(fbRes.feedbacks || []);

      if (user?.role === 'student') {
        const reqRes = await requestService.getMyRequests({ status: 'Completed', limit: 30 });
        const unrated = (reqRes.requests || []).filter((r) => !r.feedback && r.volunteer);
        setCompletedPendingFeedback(unrated);
        if (!selectedRequestId && unrated.length > 0) {
          setSelectedRequestId(unrated[0]._id);
        }
      }
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to load feedback data.'));
    } finally {
      setLoading(false);
    }
  }, [user?.role, selectedRequestId]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRequestId) {
      toast.error('Please select a completed request.');
      return;
    }
    if (comment.trim().length < 3) {
      toast.error('Please write a brief feedback comment.');
      return;
    }

    setSubmitting(true);
    try {
      await feedbackService.submitFeedback({
        requestId: selectedRequestId,
        rating,
        comment,
      });
      toast.success('Feedback submitted! Thank you for rating your Digital Saathi.');
      setComment('');
      setRating(5);
      setSelectedRequestId('');
      loadData();
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Unable to submit feedback.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Feedback & Ratings"
      subtitle={
        user?.role === 'student'
          ? 'Rate completed help sessions and review your submitted feedback'
          : 'Ratings and reviews received from students you assisted'
      }
    >
      {loading ? (
        <Loading message="Loading feedback..." />
      ) : (
        <div className="space-y-6">
          {user?.role === 'student' && (
            <div className="card">
              <h2 className="text-lg font-bold text-slate-900">Submit Feedback for Completed Request</h2>
              {completedPendingFeedback.length === 0 ? (
                <p className="mt-2 text-sm text-slate-500">
                  You have no unrated completed requests right now. Once a volunteer completes your
                  request, you can rate it here.
                </p>
              ) : (
                <form onSubmit={handleSubmit} className="mt-4 space-y-4">
                  <div>
                    <label className="label-text">Select Completed Request *</label>
                    <select
                      value={selectedRequestId}
                      onChange={(e) => setSelectedRequestId(e.target.value)}
                      className="input-field"
                      required
                    >
                      <option value="">-- Choose a completed request --</option>
                      {completedPendingFeedback.map((req) => (
                        <option key={req._id} value={req._id}>
                          {req.title} (Volunteer: {req.volunteer?.name})
                        </option>
                      ))}
                    </select>
                  </div>

                  <div>
                    <label className="label-text">Rating (1 to 5 Stars) *</label>
                    <div className="flex items-center gap-2">
                      {[1, 2, 3, 4, 5].map((star) => (
                        <button
                          key={star}
                          type="button"
                          onClick={() => setRating(star)}
                          className={`rounded-xl border p-2 transition ${
                            star <= rating
                              ? 'border-amber-300 bg-amber-50 text-amber-500'
                              : 'border-slate-200 bg-white text-slate-300'
                          }`}
                          aria-label={`Rate ${star} stars`}
                        >
                          <Star className={`h-5 w-5 ${star <= rating ? 'fill-current' : ''}`} />
                        </button>
                      ))}
                      <span className="ml-2 text-sm font-semibold text-slate-700">{rating} / 5</span>
                    </div>
                  </div>

                  <div>
                    <label className="label-text">Your Feedback *</label>
                    <textarea
                      rows={3}
                      required
                      value={comment}
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share how the volunteer helped you..."
                      className="input-field"
                    />
                  </div>

                  <button type="submit" disabled={submitting} className="btn-primary">
                    <Send className="h-4 w-4" />
                    {submitting ? 'Submitting...' : 'Submit Feedback'}
                  </button>
                </form>
              )}
            </div>
          )}

          <div>
            <h2 className="mb-4 text-lg font-bold text-slate-900">
              {user?.role === 'student' ? 'Previous Feedback Submitted' : 'Received Reviews'}
            </h2>

            {feedbacks.length === 0 ? (
              <EmptyState
                title="No feedback records yet"
                description="Feedback submitted after completed sessions will appear here."
                icon={MessageSquareHeart}
              />
            ) : (
              <div className="grid gap-4 md:grid-cols-2">
                {feedbacks.map((fb) => (
                  <div key={fb._id} className="card">
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <p className="text-sm font-bold text-slate-900">{fb.request?.title}</p>
                        <p className="text-xs text-slate-500">
                          {user?.role === 'student'
                            ? `Volunteer: ${fb.volunteer?.name}`
                            : `Student: ${fb.student?.name}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-0.5 text-amber-500">
                        {Array.from({ length: fb.rating }).map((_, idx) => (
                          <Star key={idx} className="h-4 w-4 fill-current" />
                        ))}
                      </div>
                    </div>
                    <p className="mt-3 text-sm text-slate-700">{fb.comment}</p>
                    <p className="mt-3 text-[11px] text-slate-400">
                      {new Date(fb.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </DashboardLayout>
  );
};

export default Feedback;
