import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Send, ArrowLeft } from 'lucide-react';
import toast from 'react-hot-toast';
import DashboardLayout from '../components/DashboardLayout';
import {
  requestService,
  REQUEST_CATEGORIES,
  REQUEST_PRIORITIES,
} from '../services/requestService';
import { extractErrorMessage } from '../services/api';

export const CreateRequest = () => {
  const navigate = useNavigate();
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Technical Help',
    priority: 'Medium',
    requiredSkills: '',
    location: 'Online (Google Meet / Zoom)',
    preferredDate: '',
    additionalInstructions: '',
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (formData.title.trim().length < 4) {
      toast.error('Please enter a descriptive title (at least 4 characters).');
      return;
    }
    if (formData.description.trim().length < 10) {
      toast.error('Please describe your issue in at least 10 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const data = await requestService.createRequest(formData);
      toast.success('Help request created successfully!');
      navigate(`/requests/${data.request._id}`);
    } catch (error) {
      toast.error(extractErrorMessage(error, 'Failed to create help request.'));
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <DashboardLayout
      title="Create Help Request"
      subtitle="Provide clear details so the right volunteer Saathi can assist you"
      actions={
        <button type="button" onClick={() => navigate(-1)} className="btn-secondary py-2">
          <ArrowLeft className="h-4 w-4" />
          Back
        </button>
      }
    >
      <div className="mx-auto max-w-3xl">
        <form onSubmit={handleSubmit} className="card space-y-5 p-6 sm:p-8">
          <div>
            <label className="label-text">Request Title *</label>
            <input
              type="text"
              required
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              placeholder="e.g., Need help debugging Python Pandas notebook for ML lab"
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Category *</label>
              <select
                value={formData.category}
                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                className="input-field"
              >
                {REQUEST_CATEGORIES.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="label-text">Priority</label>
              <select
                value={formData.priority}
                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                className="input-field"
              >
                {REQUEST_PRIORITIES.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="label-text">Detailed Description *</label>
            <textarea
              rows={4}
              required
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Explain what you need help with, what you have tried so far, and your expected outcome..."
              className="input-field"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="label-text">Required Skills (comma separated)</label>
              <input
                type="text"
                value={formData.requiredSkills}
                onChange={(e) => setFormData({ ...formData, requiredSkills: e.target.value })}
                placeholder="e.g., Python, Git, Data Structures"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Preferred Date</label>
              <input
                type="date"
                value={formData.preferredDate}
                onChange={(e) => setFormData({ ...formData, preferredDate: e.target.value })}
                className="input-field"
              />
            </div>
          </div>

          <div>
            <label className="label-text">Location or Online Assistance Mode *</label>
            <input
              type="text"
              required
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="Online (Google Meet) or Central Library Room 204"
              className="input-field"
            />
          </div>

          <div>
            <label className="label-text">Additional Instructions</label>
            <textarea
              rows={2}
              value={formData.additionalInstructions}
              onChange={(e) => setFormData({ ...formData, additionalInstructions: e.target.value })}
              placeholder="Optional: preferred time window, laptop OS, or prerequisite links..."
              className="input-field"
            />
          </div>

          <div className="flex flex-wrap items-center justify-end gap-3 border-t border-slate-100 pt-4">
            <button type="button" onClick={() => navigate('/student/my-requests')} className="btn-secondary">
              Cancel
            </button>
            <button type="submit" disabled={submitting} className="btn-primary">
              <Send className="h-4 w-4" />
              {submitting ? 'Submitting...' : 'Submit Help Request'}
            </button>
          </div>
        </form>
      </div>
    </DashboardLayout>
  );
};

export default CreateRequest;
