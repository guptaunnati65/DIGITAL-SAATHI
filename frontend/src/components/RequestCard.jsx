import { Link } from 'react-router-dom';
import { Calendar, MapPin, User, ArrowRight, Sparkles } from 'lucide-react';
import StatusBadge from './StatusBadge';

export const RequestCard = ({ request, actions, showStudent = true, showVolunteer = true }) => {
  const formattedDate = request.preferredDate
    ? new Date(request.preferredDate).toLocaleDateString('en-IN', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
      })
    : 'Flexible';

  const createdDate = new Date(request.createdAt).toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  });

  return (
    <div className="card flex flex-col justify-between transition-all hover:border-brand-200 hover:shadow-elevated">
      <div>
        <div className="flex flex-wrap items-center justify-between gap-2">
          <span className="inline-flex items-center gap-1 rounded-lg bg-brand-50 px-2.5 py-1 text-xs font-semibold text-brand-700">
            <Sparkles className="h-3 w-3" />
            {request.category}
          </span>
          <div className="flex items-center gap-2">
            <StatusBadge priority={request.priority} />
            <StatusBadge status={request.status} />
          </div>
        </div>

        <Link
          to={`/requests/${request._id}`}
          className="mt-3 block text-base font-bold text-slate-900 transition-colors hover:text-brand-600"
        >
          {request.title}
        </Link>

        <p className="mt-2 line-clamp-2 text-sm text-slate-600">{request.description}</p>

        {request.requiredSkills?.length > 0 && (
          <div className="mt-3 flex flex-wrap gap-1.5">
            {request.requiredSkills.slice(0, 4).map((skill) => (
              <span
                key={skill}
                className="rounded-md bg-slate-100 px-2 py-0.5 text-xs font-medium text-slate-700"
              >
                {skill}
              </span>
            ))}
          </div>
        )}

        <div className="mt-4 grid grid-cols-2 gap-2 border-t border-slate-100 pt-3 text-xs text-slate-500">
          <div className="flex items-center gap-1.5">
            <MapPin className="h-3.5 w-3.5 text-slate-400" />
            <span className="truncate">{request.location || 'Online'}</span>
          </div>
          <div className="flex items-center gap-1.5">
            <Calendar className="h-3.5 w-3.5 text-slate-400" />
            <span>Preferred: {formattedDate}</span>
          </div>
          {showStudent && request.student && (
            <div className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-slate-400" />
              <span className="truncate">Student: {request.student.name}</span>
            </div>
          )}
          {showVolunteer && (
            <div className="flex items-center gap-1.5">
              <User className="h-3.5 w-3.5 text-teal-500" />
              <span className="truncate">
                {request.volunteer ? `Saathi: ${request.volunteer.name}` : 'Awaiting Volunteer'}
              </span>
            </div>
          )}
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3">
        <span className="text-[11px] font-medium text-slate-400">Posted {createdDate}</span>
        <div className="flex flex-wrap items-center gap-2">
          <Link
            to={`/requests/${request._id}`}
            className="inline-flex items-center gap-1 text-xs font-semibold text-brand-600 hover:text-brand-700"
          >
            Details
            <ArrowRight className="h-3.5 w-3.5" />
          </Link>
          {actions}
        </div>
      </div>
    </div>
  );
};

export default RequestCard;
