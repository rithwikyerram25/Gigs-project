import React, { useMemo, useState } from 'react';
import { AlertTriangle, ArrowRight, Check, Clock, Target } from 'lucide-react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  CINEMATIC_SKILLS,
  SIMULATOR_SAMPLE_GIGS,
  type SimulatorSampleGig,
} from '../../cinematic/data';
import { GigPassFallbackCard } from './GigPassFallbackCard';

interface CinematicEarningSimProps {
  anchorRef: React.RefObject<HTMLDivElement | null>;
  webglOk: boolean;
  onStartEarning: () => void;
}

const ALL_SKILL_GROUPS: Array<SimulatorSampleGig['skillGroup']> = [
  'Video Editing',
  'Graphic Designing',
  'Web Development',
  'Market Research',
  'Data Analysis',
  'Digital Marketing',
];

const GROUP_COLORS: Record<SimulatorSampleGig['skillGroup'], string> = {
  'Video Editing': '#D71920',
  'Graphic Designing': '#FF3038',
  'Web Development': '#FFFFFF',
  'Market Research': '#D4D4D4',
  'Data Analysis': '#888888',
  'Digital Marketing': '#A30F18',
};

type ScenarioMode = 'conservative' | 'expected' | 'goal';

export const CinematicEarningSim: React.FC<CinematicEarningSimProps> = ({
  anchorRef,
  webglOk,
  onStartEarning,
}) => {
  const [target, setTarget] = useState(1200);
  const [weeklyHours, setWeeklyHours] = useState(8);
  const [activeGroups, setActiveGroups] = useState<Array<SimulatorSampleGig['skillGroup']>>(ALL_SKILL_GROUPS);
  const [gigType, setGigType] = useState<'All' | 'Micro' | 'Project'>('All');
  const [workMode, setWorkMode] = useState<'All' | 'Remote' | 'On-site'>('All');
  const [scenario, setScenario] = useState<ScenarioMode>('expected');
  const [selectedIds, setSelectedIds] = useState<string[]>(['sim-research', 'sim-design']);

  const toggleGroup = (grp: SimulatorSampleGig['skillGroup']) => {
    setActiveGroups((prev) => {
      if (prev.includes(grp)) {
        if (prev.length === 1) return prev;
        return prev.filter((c) => c !== grp);
      }
      return [...prev, grp];
    });
  };

  const applyScenario = (next: ScenarioMode) => {
    setScenario(next);
    if (next === 'conservative') {
      setTarget(900);
      setWeeklyHours(5);
      setSelectedIds(['sim-research']);
    } else if (next === 'expected') {
      setTarget(1200);
      setWeeklyHours(8);
      setSelectedIds(['sim-research', 'sim-design']);
    } else {
      setTarget(2000);
      setWeeklyHours(12);
      setSelectedIds(['sim-research', 'sim-video', 'sim-design']);
    }
  };

  const eligibleGigs = useMemo(() => {
    return SIMULATOR_SAMPLE_GIGS.filter((g) => {
      if (!activeGroups.includes(g.skillGroup)) return false;
      if (gigType !== 'All' && g.type !== gigType) return false;
      if (workMode !== 'All' && g.mode !== workMode) return false;
      return true;
    });
  }, [activeGroups, gigType, workMode]);

  const toggleGig = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const scenarioMultiplier =
    scenario === 'conservative' ? 0.85 : scenario === 'goal' ? 1.1 : 1;

  const selectedGigs = useMemo(
    () => eligibleGigs.filter((g) => selectedIds.includes(g.id)),
    [eligibleGigs, selectedIds]
  );

  const totals = useMemo(() => {
    const basePay = selectedGigs.reduce((sum, g) => sum + g.pay, 0);
    const totalPay = Math.round(basePay * scenarioMultiplier);
    const totalHours = selectedGigs.reduce((sum, g) => sum + g.hours, 0);
    const remaining = Math.max(0, target - totalPay);
    const pct = target > 0 ? Math.min(100, Math.round((totalPay / target) * 100)) : 0;
    const rawPct = target > 0 ? Math.round((totalPay / target) * 100) : 0;
    const overHours = totalHours > weeklyHours;
    return { basePay, totalPay, totalHours, remaining, pct, rawPct, overHours };
  }, [selectedGigs, scenarioMultiplier, target, weeklyHours]);

  const earningsBySkill = useMemo(() => {
    const map = new Map<SimulatorSampleGig['skillGroup'], { pay: number; hours: number }>();
    selectedGigs.forEach((g) => {
      const cur = map.get(g.skillGroup) ?? { pay: 0, hours: 0 };
      map.set(g.skillGroup, {
        pay: cur.pay + Math.round(g.pay * scenarioMultiplier),
        hours: cur.hours + g.hours,
      });
    });
    return ALL_SKILL_GROUPS.map((grp) => ({
      name: grp.split(' ')[0],
      fullName: grp,
      earnings: map.get(grp)?.pay ?? 0,
      hours: map.get(grp)?.hours ?? 0,
      color: GROUP_COLORS[grp],
    })).filter((d) => d.earnings > 0 || d.hours > 0);
  }, [selectedGigs, scenarioMultiplier]);

  const ringRadius = 56;
  const ringCirc = 2 * Math.PI * ringRadius;
  const ringOffset = ringCirc * (1 - totals.pct / 100);

  return (
    <section
      id="earnings"
      className="relative py-24 sm:py-32 px-5 sm:px-8 lg:px-12 overflow-hidden"
      style={{
        background:
          'radial-gradient(ellipse 65% 55% at 22% 45%, rgba(215,25,32,0.16) 0%, transparent 64%), #0A0A0A',
      }}
    >
      <div className="max-w-7xl mx-auto relative z-10">
        {/* Heading */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-12">
          <div className="max-w-2xl">
            <p className="cine-mono text-xs uppercase tracking-[0.22em] text-[#FF3038] mb-3">
              04 // Earning Simulator
            </p>
            <h2 className="cine-display text-4xl sm:text-5xl lg:text-6xl font-bold uppercase tracking-tight leading-[0.98] text-white">
              TURN YOUR SKILLS <span className="text-[#FF3038]">INTO EARNINGS.</span>
            </h2>
            <p className="mt-4 text-base text-[#C2C2C2] leading-relaxed max-w-xl">
              Plan realistic weekly earnings based on your skills, available opportunities, and working hours.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            {(
              [
                { id: 'conservative', label: 'Conservative' },
                { id: 'expected', label: 'Expected' },
                { id: 'goal', label: 'Goal-based' },
              ] as const
            ).map((sc) => (
              <button
                key={sc.id}
                type="button"
                onClick={() => applyScenario(sc.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${
                  scenario === sc.id
                    ? 'bg-[#D71920] text-white border-[#FF3038]'
                    : 'bg-[#171717] text-[#C2C2C2] border-white/15 hover:border-[#D71920]'
                }`}
              >
                {sc.label}
              </button>
            ))}
          </div>
        </div>

        {/* Main 12-col layout */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left: 3D Earnings Pass Anchor + Target Ring */}
          <div className="lg:col-span-4 space-y-6">
            <div
              ref={anchorRef}
              className="relative h-[340px] sm:h-[390px] w-full flex items-center justify-center rounded-3xl border border-[#D71920]/30"
              style={{
                background:
                  'radial-gradient(circle at 50% 50%, rgba(215,25,32,0.16) 0%, rgba(16,16,16,0.5) 70%)',
              }}
            >
              {!webglOk && (
                <GigPassFallbackCard
                  skill={CINEMATIC_SKILLS[0]}
                  faceMode="earnings"
                  flipped={false}
                  className="w-[215px] h-[300px]"
                />
              )}
              <span className="sr-only">
                Travelling 3D Gig Pass displayed in Earnings Planner mode
              </span>
            </div>

            <div className="cine-glass-panel rounded-2xl p-6 flex items-center gap-5">
              <div className="relative w-[132px] h-[132px] shrink-0">
                <svg className="w-full h-full -rotate-90" viewBox="0 0 132 132">
                  <circle
                    cx="66"
                    cy="66"
                    r={ringRadius}
                    fill="none"
                    stroke="rgba(255,255,255,0.1)"
                    strokeWidth="10"
                  />
                  <circle
                    cx="66"
                    cy="66"
                    r={ringRadius}
                    fill="none"
                    stroke={totals.overHours ? '#FF3038' : '#D71920'}
                    strokeWidth="10"
                    strokeLinecap="round"
                    strokeDasharray={ringCirc}
                    strokeDashoffset={ringOffset}
                    style={{ transition: 'stroke-dashoffset 500ms cubic-bezier(.22,.61,.36,1)' }}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="cine-display text-2xl font-bold text-white">
                    {totals.rawPct}%
                  </span>
                  <span className="cine-mono text-[10px] uppercase text-[#888888]">
                    of target
                  </span>
                </div>
              </div>

              <div className="space-y-2 min-w-0">
                <div>
                  <div className="cine-mono text-[11px] uppercase text-[#FF3038]">
                    Estimated Total
                  </div>
                  <div className="cine-display text-3xl font-bold text-white">
                    ₹{totals.totalPay.toLocaleString('en-IN')}
                  </div>
                </div>
                <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#C2C2C2] cine-mono">
                  <span className="inline-flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#FF3038]" />
                    {totals.totalHours}h / {weeklyHours}h
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Target className="w-3.5 h-3.5 text-white" />
                    {totals.remaining === 0 ? 'Goal met' : `₹${totals.remaining} left`}
                  </span>
                </div>
              </div>
            </div>

            {totals.overHours && (
              <div className="rounded-xl p-4 bg-[#D71920]/15 border border-[#FF3038]/50 flex items-start gap-3 text-xs text-white leading-relaxed">
                <AlertTriangle className="w-4 h-4 text-[#FF3038] shrink-0 mt-0.5" />
                <span>
                  Selected opportunities require <strong>{totals.totalHours} hrs</strong>, exceeding your{' '}
                  <strong>{weeklyHours} hrs/week</strong> schedule. Adjust selections or hours.
                </span>
              </div>
            )}

            <button
              type="button"
              onClick={onStartEarning}
              className="w-full inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full bg-[#D71920] hover:bg-[#A30F18] text-white font-bold text-sm transition-colors cursor-pointer"
            >
              Start earning with st. Gigs
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          {/* Right: Controls, Skill Opportunities & Recharts */}
          <div className="lg:col-span-8 space-y-6">
            <div className="cine-glass-panel rounded-2xl p-6 space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <label className="block">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#C2C2C2]">Earning target</span>
                    <span className="cine-mono text-sm font-semibold text-[#FF3038]">
                      ₹{target.toLocaleString('en-IN')}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={400}
                    max={3500}
                    step={50}
                    value={target}
                    onChange={(e) => setTarget(Number(e.target.value))}
                    className="w-full accent-[#D71920] cursor-pointer"
                  />
                  <div className="flex justify-between cine-mono text-[10px] text-[#888888] mt-1">
                    <span>₹400</span>
                    <span>₹1,500</span>
                    <span>₹3,500</span>
                  </div>
                </label>

                <label className="block">
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-medium text-[#C2C2C2]">Weekly available hours</span>
                    <span className="cine-mono text-sm font-semibold text-white">
                      {weeklyHours} hrs / week
                    </span>
                  </div>
                  <input
                    type="range"
                    min={2}
                    max={20}
                    step={1}
                    value={weeklyHours}
                    onChange={(e) => setWeeklyHours(Number(e.target.value))}
                    className="w-full accent-white cursor-pointer"
                  />
                  <div className="flex justify-between cine-mono text-[10px] text-[#888888] mt-1">
                    <span>2 hrs</span>
                    <span>10 hrs</span>
                    <span>20 hrs</span>
                  </div>
                </label>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-4 pt-4 border-t border-white/10">
                <div className="flex flex-wrap gap-1.5">
                  {ALL_SKILL_GROUPS.map((grp) => {
                    const active = activeGroups.includes(grp);
                    return (
                      <button
                        key={grp}
                        type="button"
                        onClick={() => toggleGroup(grp)}
                        className={`px-3 py-1.5 rounded-full text-xs font-medium border transition-colors cursor-pointer ${
                          active
                            ? 'bg-[#D71920]/25 text-white border-[#D71920]'
                            : 'bg-[#171717] text-[#888888] border-white/10 hover:text-white'
                        }`}
                      >
                        {grp}
                      </button>
                    );
                  })}
                </div>

                <div className="flex flex-wrap gap-2">
                  <select
                    aria-label="Preferred gig type"
                    value={gigType}
                    onChange={(e) => setGigType(e.target.value as 'All' | 'Micro' | 'Project')}
                    className="px-3 py-1.5 rounded-lg bg-[#171717] border border-white/15 text-xs text-white"
                  >
                    <option value="All">All types</option>
                    <option value="Micro">Short task</option>
                    <option value="Project">Project</option>
                  </select>
                  <select
                    aria-label="Work mode filter"
                    value={workMode}
                    onChange={(e) => setWorkMode(e.target.value as 'All' | 'Remote' | 'On-site')}
                    className="px-3 py-1.5 rounded-lg bg-[#171717] border border-white/15 text-xs text-white"
                  >
                    <option value="All">All modes</option>
                    <option value="Remote">Remote</option>
                    <option value="On-site">On-site</option>
                  </select>
                </div>
              </div>
            </div>

            <div>
              <div className="flex items-center justify-between mb-3">
                <span className="cine-mono text-[11px] uppercase tracking-[0.18em] text-[#888888]">
                  Toggle skill opportunities ({selectedGigs.length} selected)
                </span>
                <span className="text-[11px] text-[#888888]">
                  Scenario factor: {Math.round(scenarioMultiplier * 100)}%
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {eligibleGigs.length === 0 ? (
                  <div className="col-span-full cine-glass-panel rounded-xl p-6 text-center text-sm text-[#888888]">
                    No sample opportunities match your current filter. Enable another skill or reset filters.
                  </div>
                ) : (
                  eligibleGigs.map((g) => {
                    const isSelected = selectedIds.includes(g.id);
                    return (
                      <button
                        key={g.id}
                        type="button"
                        onClick={() => toggleGig(g.id)}
                        className={`text-left rounded-xl p-4 border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                          isSelected
                            ? 'bg-[#D71920]/15 border-[#D71920]'
                            : 'bg-[#141414] border-white/10 hover:border-white/30'
                        }`}
                      >
                        <div className="min-w-0">
                          <div className="text-sm font-semibold text-white truncate">{g.title}</div>
                          <div className="cine-mono text-[11px] text-[#888888] mt-1">
                            {g.skillGroup} · {g.hours} hrs · {g.mode}
                          </div>
                        </div>
                        <div className="flex items-center gap-3 shrink-0">
                          <span className="cine-mono text-sm font-semibold text-white">₹{g.pay}</span>
                          <span
                            className={`w-5 h-5 rounded-md border flex items-center justify-center ${
                              isSelected
                                ? 'bg-[#D71920] border-[#FF3038] text-white'
                                : 'border-white/25'
                            }`}
                          >
                            {isSelected && <Check className="w-3.5 h-3.5 stroke-[3]" />}
                          </span>
                        </div>
                      </button>
                    );
                  })
                )}
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="cine-glass-panel rounded-2xl p-5">
                <div className="cine-mono text-[11px] uppercase tracking-[0.14em] text-[#888888] mb-4">
                  Earnings by Skill (₹)
                </div>
                <div className="h-[190px] w-full">
                  {earningsBySkill.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-[#888888]">
                      Select an opportunity to preview earnings.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart data={earningsBySkill} margin={{ top: 4, right: 8, left: -18, bottom: 0 }}>
                        <XAxis
                          dataKey="name"
                          tick={{ fill: '#C2C2C2', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          tick={{ fill: '#888888', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                          contentStyle={{
                            backgroundColor: '#171717',
                            border: '1px solid rgba(255,255,255,0.18)',
                            borderRadius: 10,
                            fontSize: 12,
                            color: '#FFFFFF',
                          }}
                          formatter={(val: unknown) => [`₹${val}`, 'Estimated']}
                        />
                        <Bar dataKey="earnings" radius={[8, 8, 0, 0]} maxBarSize={38}>
                          {earningsBySkill.map((entry) => (
                            <Cell key={entry.fullName} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>

              <div className="cine-glass-panel rounded-2xl p-5">
                <div className="cine-mono text-[11px] uppercase tracking-[0.14em] text-[#888888] mb-4">
                  Time Allocation (Hours)
                </div>
                <div className="h-[190px] w-full">
                  {earningsBySkill.length === 0 ? (
                    <div className="h-full flex items-center justify-center text-xs text-[#888888]">
                      Select an opportunity to preview time split.
                    </div>
                  ) : (
                    <ResponsiveContainer width="100%" height="100%">
                      <BarChart
                        data={earningsBySkill}
                        layout="vertical"
                        margin={{ top: 4, right: 12, left: 6, bottom: 0 }}
                      >
                        <XAxis
                          type="number"
                          tick={{ fill: '#888888', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <YAxis
                          type="category"
                          dataKey="name"
                          width={74}
                          tick={{ fill: '#C2C2C2', fontSize: 11 }}
                          axisLine={false}
                          tickLine={false}
                        />
                        <Tooltip
                          cursor={{ fill: 'rgba(255,255,255,0.05)' }}
                          contentStyle={{
                            backgroundColor: '#171717',
                            border: '1px solid rgba(255,255,255,0.18)',
                            borderRadius: 10,
                            fontSize: 12,
                            color: '#FFFFFF',
                          }}
                          formatter={(val: unknown) => [`${val} hrs`, 'Estimated time']}
                        />
                        <Bar dataKey="hours" radius={[0, 8, 8, 0]} maxBarSize={22}>
                          {earningsBySkill.map((entry) => (
                            <Cell key={entry.fullName} fill={entry.color} />
                          ))}
                        </Bar>
                      </BarChart>
                    </ResponsiveContainer>
                  )}
                </div>
              </div>
            </div>

            <p className="text-xs text-[#888888]">
              Illustrative projections based on sample rates and hours. Actual earnings depend on available opportunities and completed deliverables.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
};
