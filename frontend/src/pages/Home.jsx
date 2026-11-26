import { Link } from 'react-router-dom';
import {
  ArrowRight,
  BookOpen,
  Code2,
  Compass,
  Laptop,
  ShieldCheck,
  Sparkles,
  Users,
  CheckCircle2,
  Star,
  Clock,
} from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import { useAuth } from '../context/AuthContext';

const CATEGORIES = [
  {
    name: 'Academic Help',
    desc: 'Peer tutoring, exam prep, notes structuring, and concept clarity across core subjects.',
    icon: BookOpen,
    color: 'bg-blue-50 text-blue-600',
  },
  {
    name: 'Technical Help',
    desc: 'Debugging code, Git workflows, AI/ML setup, cloud labs, and project architecture guidance.',
    icon: Code2,
    color: 'bg-indigo-50 text-indigo-600',
  },
  {
    name: 'Career Guidance',
    desc: 'Resume reviews, mock interviews, internship preparation, and portfolio feedback.',
    icon: Compass,
    color: 'bg-teal-50 text-teal-600',
  },
  {
    name: 'Digital Assistance',
    desc: 'Portal navigation, scholarship forms, document digitization, and software onboarding.',
    icon: Laptop,
    color: 'bg-amber-50 text-amber-600',
  },
];

const WORKFLOW_STEPS = [
  {
    step: '01',
    title: 'Submit a Help Request',
    desc: 'Students describe their challenge, select a category, priority, and preferred session mode.',
  },
  {
    step: '02',
    title: 'Verified Saathi Accepts',
    desc: 'Skilled student volunteers browse pending requests and claim the ones matching their expertise.',
  },
  {
    step: '03',
    title: 'Track & Collaborate',
    desc: 'Follow live status milestones from Accepted to In Progress and Completed with full transparency.',
  },
  {
    step: '04',
    title: 'Rate & Empower',
    desc: 'Students submit 1–5 star ratings and feedback to recognize helpful volunteers.',
  },
];

export const Home = () => {
  const { isAuthenticated, getDashboardPath } = useAuth();

  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        {/* Hero */}
        <section className="relative overflow-hidden border-b border-slate-200/80 bg-white">
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,_rgba(59,106,246,0.10),_transparent_50%),radial-gradient(circle_at_bottom_left,_rgba(13,148,136,0.08),_transparent_45%)]" />
          <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 sm:py-24 lg:px-8">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="inline-flex items-center gap-2 rounded-full border border-brand-200 bg-brand-50 px-3.5 py-1.5 text-xs font-semibold text-brand-700">
                  <Sparkles className="h-3.5 w-3.5" />
                  Campus Peer Support & Digital Mentorship
                </div>

                <h1 className="mt-5 text-4xl font-extrabold tracking-tight text-slate-900 sm:text-5xl lg:text-[3.4rem] lg:leading-[1.1]">
                  Empowering Students Through{' '}
                  <span className="bg-gradient-to-r from-brand-600 to-teal-600 bg-clip-text text-transparent">
                    Digital Saathi
                  </span>{' '}
                  Volunteering
                </h1>

                <p className="mt-5 max-w-2xl text-base leading-relaxed text-slate-600 sm:text-lg">
                  GPU Digital Saathi connects students seeking academic, technical, or digital guidance
                  with verified peer volunteers—complete with live request tracking, skill matching, and
                  transparent feedback.
                </p>

                <div className="mt-8 flex flex-wrap items-center gap-3.5">
                  {isAuthenticated ? (
                    <Link to={getDashboardPath()} className="btn-primary px-6 py-3 text-base">
                      Open Your Dashboard
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <>
                      <Link to="/register" className="btn-primary px-6 py-3 text-base">
                        Request Help as Student
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                      <Link to="/register/volunteer" className="btn-secondary px-6 py-3 text-base">
                        Join as Volunteer Saathi
                      </Link>
                    </>
                  )}
                </div>

                <div className="mt-10 grid grid-cols-3 gap-4 border-t border-slate-100 pt-6 sm:max-w-lg">
                  <div>
                    <p className="text-2xl font-extrabold text-slate-900">6+</p>
                    <p className="text-xs font-medium text-slate-500">Help Categories</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-slate-900">1-to-1</p>
                    <p className="text-xs font-medium text-slate-500">Dedicated Matching</p>
                  </div>
                  <div>
                    <p className="text-2xl font-extrabold text-slate-900">Live</p>
                    <p className="text-xs font-medium text-slate-500">Milestone Tracking</p>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5">
                <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-elevated">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                    <div>
                      <p className="text-xs font-semibold uppercase tracking-wider text-brand-600">
                        Live Platform Flow
                      </p>
                      <h2 className="text-lg font-bold text-slate-900">How Assistance Happens</h2>
                    </div>
                    <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-700">
                      Real-Time Sync
                    </span>
                  </div>

                  <div className="mt-5 space-y-4">
                    <div className="flex items-start gap-3.5 rounded-2xl bg-slate-50 p-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
                        <Clock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">1. Pending Request Created</p>
                        <p className="text-xs text-slate-500">
                          Student posts a Python debugging or digital portal help request.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 rounded-2xl bg-slate-50 p-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700">
                        <Users className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">2. Atomic Volunteer Claim</p>
                        <p className="text-xs text-slate-500">
                          One volunteer accepts the task—no duplicate assignments possible.
                        </p>
                      </div>
                    </div>

                    <div className="flex items-start gap-3.5 rounded-2xl bg-slate-50 p-3.5">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-700">
                        <CheckCircle2 className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-slate-900">3. Completed & Rated</p>
                        <p className="text-xs text-slate-500">
                          Student tracks completion and awards a verified 5-star rating.
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Categories */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-bold uppercase tracking-widest text-brand-600">Support Areas</p>
            <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
              Assistance Designed for Every Student Need
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm text-slate-600 sm:text-base">
              Whether you are stuck on a coding assignment, navigating university portals, or preparing for
              placements, a Digital Saathi is ready to help.
            </p>
          </div>

          <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {CATEGORIES.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.name} className="card transition-all hover:-translate-y-0.5 hover:shadow-elevated">
                  <div className={`flex h-11 w-11 items-center justify-center rounded-xl ${item.color}`}>
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-4 text-base font-bold text-slate-900">{item.name}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </section>

        {/* Workflow */}
        <section className="border-y border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-teal-600">How It Works</p>
                <h2 className="mt-2 text-2xl font-extrabold text-slate-900 sm:text-3xl">
                  Four Clear Steps From Request to Resolution
                </h2>
              </div>
              <Link to="/about" className="text-sm font-semibold text-brand-600 hover:text-brand-700">
                Learn more about our mission &rarr;
              </Link>
            </div>

            <div className="mt-10 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {WORKFLOW_STEPS.map((item) => (
                <div key={item.step} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-6">
                  <span className="text-xs font-extrabold tracking-widest text-brand-600">
                    STEP {item.step}
                  </span>
                  <h3 className="mt-3 text-base font-bold text-slate-900">{item.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-600">{item.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Role CTA */}
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid gap-6 lg:grid-cols-3">
            <div className="card border-brand-100 bg-gradient-to-br from-brand-600 to-brand-800 text-white lg:col-span-2">
              <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-brand-100">
                <Star className="h-4 w-4" />
                Ready to get started?
              </div>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                Build a Supportive Digital Campus Together
              </h2>
              <p className="mt-3 max-w-xl text-sm leading-relaxed text-brand-100">
                Create your free account in under a minute. Students can submit requests immediately, and
                volunteers can start mentoring peers right away.
              </p>
              <div className="mt-6 flex flex-wrap gap-3">
                <Link
                  to="/register"
                  className="inline-flex items-center gap-2 rounded-xl bg-white px-5 py-2.5 text-sm font-bold text-brand-700 shadow-sm transition hover:bg-brand-50"
                >
                  Register as Student
                </Link>
                <Link
                  to="/register/volunteer"
                  className="inline-flex items-center gap-2 rounded-xl border border-white/30 bg-white/10 px-5 py-2.5 text-sm font-bold text-white transition hover:bg-white/20"
                >
                  Register as Volunteer
                </Link>
              </div>
            </div>

            <div className="card flex flex-col justify-between">
              <div>
                <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-slate-100 text-slate-700">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <h3 className="mt-4 text-lg font-bold text-slate-900">Role-Based Governance</h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  Dedicated Student, Volunteer, and Admin portals secured with JWT authentication, bcrypt
                  password hashing, and real-time analytics.
                </p>
              </div>
              <Link to="/admin/login" className="mt-5 text-sm font-semibold text-brand-600 hover:underline">
                Administrator Portal &rarr;
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default Home;
