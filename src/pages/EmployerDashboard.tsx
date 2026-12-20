import React, { useMemo } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { PlusSquare, ShieldCheck, Users } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { ApplicationStatusText } from '../components/StatusText';
import { formatINR, formatShortDate } from '../utils/format';

export const EmployerDashboard: React.FC = () => {
  const { state, currentEmployer } = useApp();
  const navigate = useNavigate();

  const myGigs = useMemo(
    () => state.gigs.filter((g) => g.employerId === currentEmployer.id),
    [state.gigs, currentEmployer.id]
  );

  const myGigIds = useMemo(() => new Set(myGigs.map((g) => g.id)), [myGigs]);

  const myApps = useMemo(
    () => state.applications.filter((a) => myGigIds.has(a.gigId)),
    [state.applications, myGigIds]
  );

  const myPayments = useMemo(
    () => state.payments.filter((p) => p.employerId === currentEmployer.id),
    [state.payments, currentEmployer.id]
  );

  const activeGigs = myGigs.filter((g) => g.status === 'Open').length;
  const shortlisted = myApps.filter((a) => a.status === 'Shortlisted').length;
  const selected = myApps.filter((a) => a.status === 'Selected').length;
  const ongoing = myApps.filter((a) => ['Work in Progress', 'Revision Requested'].includes(a.status)).length;
  const pendingApprovals = myApps.filter((a) => a.status === 'Submitted for Approval').length;
  const completed = myApps.filter((a) => ['Approved', 'Payment Processing', 'Paid'].includes(a.status)).length;

  const spendData = useMemo(() => {
    const paid = myPayments.filter((p) => p.status === 'Paid').reduce((s, p) => s + p.amount, 0);
    const queued = myPayments
      .filter((p) => p.status === 'Approved (Unpaid)' || p.status === 'Processing')
      .reduce((s, p) => s + p.amount, 0);
    const pending = myPayments.filter((p) => p.status === 'Pending').reduce((s, p) => s + p.amount, 0);
    return [
      { stage: 'Paid', amount: paid },
      { stage: 'Queued', amount: queued },
      { stage: 'Pending Review', amount: pending },
    ];
  }, [myPayments]);

  const pendingProofs = state.skillProofs.filter((sp) => sp.reviewDecision === 'Pending').length;

  return (
    <div className="space-y-6">
      <div className="surface-card rounded-xl p-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-emerald-600 dark:text-emerald-400">
            {currentEmployer.verificationStatus} · {currentEmployer.industry}
          </p>
          <h2 className="text-2xl font-bold tracking-tight text-primary-ink mt-1">
            {currentEmployer.companyName}
          </h2>
          <p className="text-sm text-secondary-ink mt-1">
            Review student applications, score SkillProof submissions, and track simulated payouts.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button
            type="button"
            onClick={() => navigate('/employer/skillproof')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg border divider-hairline text-xs font-semibold text-primary-ink hover:bg-[var(--bg-subtle)] cursor-pointer"
          >
            <ShieldCheck className="w-3.5 h-3.5" /> SkillProof Queue ({pendingProofs})
          </button>
          <button
            type="button"
            onClick={() => navigate('/employer/post')}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-[#D71920] hover:bg-[#A30F18] text-white text-xs font-semibold cursor-pointer"
          >
            <PlusSquare className="w-3.5 h-3.5" /> Post a Gig
          </button>
        </div>
      </div>

      {/* Employer KPI strip */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Active gigs', value: activeGigs },
          { label: 'Applications received', value: myApps.length },
          { label: 'Shortlisted candidates', value: shortlisted },
          { label: 'Selected students', value: selected },
          { label: 'Ongoing projects', value: ongoing },
          { label: 'Completed deliverables', value: completed },
          { label: 'Pending approvals', value: pendingApprovals },
          { label: 'All-time completed', value: currentEmployer.completedGigsCount },
        ].map((kpi) => (
          <div key={kpi.label} className="surface-card rounded-xl p-4">
            <div className="text-xs text-secondary-ink">{kpi.label}</div>
            <div className="text-2xl font-bold num-tabular text-primary-ink mt-1">{kpi.value}</div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
        <div className="xl:col-span-7 surface-card rounded-xl overflow-hidden">
          <div className="px-5 py-4 border-b divider-hairline flex items-center justify-between">
            <h3 className="text-base font-semibold text-primary-ink">Recent Applicants</h3>
            <Link to="/employer/applicants" className="text-xs font-semibold text-[#D71920] dark:text-[#FF3038] hover:underline inline-flex items-center gap-1">
              <Users className="w-3.5 h-3.5" /> Review all
            </Link>
          </div>
          {myApps.length === 0 ? (
            <div className="p-8 text-center text-sm text-secondary-ink">No applications received yet.</div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-xs text-muted-ink border-b divider-hairline text-left">
                  <tr>
                    <th className="py-3 px-5 font-medium">Applicant</th>
                    <th className="py-3 px-4 font-medium">Gig</th>
                    <th className="py-3 px-4 font-medium">Status</th>
                    <th className="py-3 px-5 font-medium text-right">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divider-hairline">
                  {myApps.slice(0, 5).map((app) => {
                    const stu = state.students.find((s) => s.id === app.studentId);
                    const gig = state.gigs.find((g) => g.id === app.gigId);
                    return (
                      <tr key={app.id} className="hover:bg-[var(--bg-subtle)]/40">
                        <td className="py-3 px-5 font-medium text-primary-ink">{stu?.fullName ?? 'Student'}</td>
                        <td className="py-3 px-4 text-xs text-secondary-ink">{gig?.title}</td>
                        <td className="py-3 px-4"><ApplicationStatusText status={app.status} /></td>
                        <td className="py-3 px-5 text-right text-xs text-muted-ink num-tabular">
                          {formatShortDate(app.appliedDate)}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>

        <div className="xl:col-span-5 surface-card rounded-xl p-5">
          <h3 className="text-base font-semibold text-primary-ink mb-4">Campaign Spending Overview (Demo)</h3>
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={spendData}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border-hairline)" />
                <XAxis dataKey="stage" tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <YAxis tick={{ fontSize: 11, fill: 'var(--text-secondary)' }} />
                <Tooltip
                  formatter={(val) => formatINR(Number(val))}
                  contentStyle={{
                    backgroundColor: 'var(--bg-surface)',
                    borderColor: 'var(--border-hairline)',
                    borderRadius: '8px',
                    fontSize: '12px',
                  }}
                />
                <Bar dataKey="amount" fill="#D71920" radius={[6, 6, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};
