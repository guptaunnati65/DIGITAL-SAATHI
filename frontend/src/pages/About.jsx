import { Link } from 'react-router-dom';
import { Award, HeartHandshake, Lock, Target, Users } from 'lucide-react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';

export const About = () => {
  return (
    <div className="flex min-h-screen flex-col bg-slate-50">
      <Navbar />

      <main className="flex-1">
        <section className="border-b border-slate-200 bg-white py-16">
          <div className="mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
            <span className="inline-flex rounded-full bg-brand-50 px-3.5 py-1 text-xs font-semibold text-brand-700">
              About GPU Digital Saathi
            </span>
            <h1 className="mt-4 text-3xl font-extrabold tracking-tight text-slate-900 sm:text-4xl">
              Bridging Campus Knowledge Gaps Through Peer Mentorship
            </h1>
            <p className="mt-4 text-base leading-relaxed text-slate-600">
              GPU Digital Saathi is a student-first digital assistance and volunteering ecosystem built to
              ensure no learner gets left behind due to technical hurdles, academic doubts, or lack of
              digital guidance.
            </p>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
          <div className="grid gap-6 md:grid-cols-3">
            <div className="card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-brand-50 text-brand-600">
                <Target className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">Our Mission</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Provide a structured, transparent, and welcoming platform where students can request help
                on demand and skilled peers can contribute meaningfully.
              </p>
            </div>

            <div className="card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-teal-50 text-teal-600">
                <HeartHandshake className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">Volunteer Culture</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Digital Saathis earn recognition through verified student ratings, completed milestones, and
                real-world leadership experience across departments.
              </p>
            </div>

            <div className="card">
              <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-amber-50 text-amber-600">
                <Lock className="h-5 w-5" />
              </div>
              <h2 className="mt-4 text-lg font-bold text-slate-900">Security & Accountability</h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-600">
                Every request follows atomic assignment rules, role-based permissions, status history logs,
                and active administrative moderation.
              </p>
            </div>
          </div>

          <div className="mt-10 card flex flex-col items-center justify-between gap-6 bg-slate-900 text-white sm:flex-row">
            <div className="flex items-start gap-4">
              <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-brand-600">
                <Users className="h-6 w-6" />
              </div>
              <div>
                <h3 className="text-lg font-bold">Join the GPU Digital Saathi Community</h3>
                <p className="mt-1 text-sm text-slate-300">
                  Start as a student seeking support or step up as a volunteer mentor today.
                </p>
              </div>
            </div>
            <div className="flex shrink-0 gap-3">
              <Link to="/register" className="btn-primary">
                <Award className="h-4 w-4" />
                Create Account
              </Link>
            </div>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
};

export default About;
