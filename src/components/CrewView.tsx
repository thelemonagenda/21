import React, { useState } from 'react';
import { Ship } from '../types/game';
import { sound } from '../audio/soundFx';
import { getArtworkUrl } from '../utils/artwork';
import { Activity, CircleUserRound, ClipboardList, Command, Crosshair, FlaskConical, Plus, Shield, Sparkles, Wrench } from 'lucide-react';

const STATIONS = [
  { name: 'Command', color: '#ef4444', icon: Command, position: 'lg:left-1/2 lg:top-[13%]' },
  { name: 'Science', color: '#2dd4bf', icon: FlaskConical, position: 'lg:left-[83%] lg:top-[31%]' },
  { name: 'Engineering', color: '#f5b942', icon: Wrench, position: 'lg:left-[83%] lg:top-[69%]' },
  { name: 'Weapons', color: '#fb923c', icon: Crosshair, position: 'lg:left-1/2 lg:top-[87%]' },
  { name: 'Security', color: '#a78bfa', icon: Shield, position: 'lg:left-[17%] lg:top-[69%]' },
  { name: 'Piloting', color: '#60a5fa', icon: Activity, position: 'lg:left-[17%] lg:top-[31%]' },
] as const;

const CREW_MEMBERS = ['Crew Member 1', 'Crew Member 2', 'Crew Member 3', 'Crew Member 4'];

interface CrewViewProps {
  ship: Ship;
}

export const CrewView: React.FC<CrewViewProps> = ({ ship }) => {
  const [assignments, setAssignments] = useState<Record<string, string>>({});

  const updateAssignment = (stationName: string, crewMember: string) => {
    sound.playSelect();
    setAssignments((current) => {
      if (crewMember) {
        const otherAssignment = Object.entries(current).find(([station]) => station !== stationName && current[station] === crewMember);
        if (otherAssignment) {
          return { ...current, [otherAssignment[0]]: '', [stationName]: crewMember };
        }
      }
      return { ...current, [stationName]: crewMember };
    });
  };

  const activeCrewCount = Object.values(assignments).filter(Boolean).length;

  return (
    <div className="w-full h-full overflow-y-auto no-scrollbar bg-slate-950 p-3 sm:p-5 md:p-6 pb-20">
      <div className="max-w-7xl mx-auto space-y-5">
        <header className="ev-panel rounded-xl p-4 sm:p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-xs font-mono text-violet-300 uppercase tracking-[0.2em] font-bold">
              SHIPBOARD PERSONNEL // CREW DECK
            </span>
            <h1 className="text-xl sm:text-2xl font-display font-black text-white uppercase mt-1">
              Four-Person Combat Crew
            </h1>
            <p className="text-xs sm:text-sm text-slate-400 font-mono mt-1">
              Assign crew to stations aboard the {ship.name}.
            </p>
          </div>
          <div className="ev-panel-inset rounded-lg px-4 py-2 text-right">
            <span className="block text-[10px] text-slate-500 font-mono uppercase tracking-widest">Active Crew Slots</span>
            <span className="text-violet-300 font-display text-lg font-black">{activeCrewCount} / 4</span>
          </div>
        </header>

        <section className="ev-panel rounded-2xl p-3 sm:p-5 space-y-4">
          <div className="flex items-center justify-between gap-3 px-1">
            <div>
              <span className="text-[10px] text-cyan-400 font-mono uppercase tracking-widest font-bold">Combat Stations</span>
              <h2 className="text-lg font-display font-black text-slate-100 uppercase">Crew Assignment Board</h2>
            </div>
            <span className="hidden sm:inline text-[10px] text-slate-500 font-mono">Assign crew to a fixed station around the ship</span>
          </div>

          <div className="relative">
            <svg
              className="absolute inset-0 z-0 hidden h-full w-full pointer-events-none lg:block"
              viewBox="0 0 1000 800"
              preserveAspectRatio="none"
              aria-hidden="true"
            >
              <defs>
                <filter id="crew-link-glow" x="-50%" y="-50%" width="200%" height="200%">
                  <feGaussianBlur stdDeviation="4" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
              </defs>
              {[
                { name: 'Command', d: 'M 500 104 L 500 400', x: 500, y: 104 },
                { name: 'Science', d: 'M 830 240 L 500 400', x: 830, y: 240 },
                { name: 'Engineering', d: 'M 830 560 L 500 400', x: 830, y: 560 },
                { name: 'Weapons', d: 'M 500 696 L 500 400', x: 500, y: 696 },
                { name: 'Security', d: 'M 170 560 L 500 400', x: 170, y: 560 },
                { name: 'Piloting', d: 'M 170 240 L 500 400', x: 170, y: 240 },
              ].map(({ name, d, x, y }) => {
                const station = STATIONS.find((item) => item.name === name)!;
                const isActive = Boolean(assignments[name]);
                return (
                  <g key={name} filter={isActive ? 'url(#crew-link-glow)' : undefined}>
                    <path
                      d={d}
                      fill="none"
                      stroke={station.color}
                      strokeWidth={isActive ? 4 : 2}
                      strokeOpacity={isActive ? 0.95 : 0.18}
                      strokeDasharray={isActive ? undefined : '5 8'}
                    />
                    <circle
                      cx={x}
                      cy={y}
                      r={isActive ? 7 : 5}
                      fill={station.color}
                      fillOpacity={isActive ? 1 : 0.2}
                    />
                  </g>
                );
              })}
              <circle cx="500" cy="350" r="18" fill="#e2e8f0" fillOpacity="0.08" />
            </svg>

            <div className="relative z-10 flex flex-col gap-3 sm:grid sm:grid-cols-2 sm:gap-4 lg:block lg:h-[800px]">
              <div className="order-first flex min-h-44 items-center justify-center sm:col-span-2 lg:absolute lg:left-1/2 lg:top-1/2 lg:z-10 lg:min-h-0 lg:-translate-x-1/2 lg:-translate-y-1/2">
                <div className="relative flex h-40 w-40 items-center justify-center rounded-full border border-slate-500/50 bg-slate-950/95 shadow-[0_0_40px_rgba(56,189,248,0.16)] sm:h-48 sm:w-48 lg:h-56 lg:w-56">
                  <div className="absolute inset-2 rounded-full border border-slate-700/70" />
                  {ship.image ? (
                    <img src={getArtworkUrl(ship.image, 'large')} alt={`${ship.name}`} className="relative h-32 w-32 object-contain sm:h-40 sm:w-40 lg:h-48 lg:w-48" />
                  ) : (
                    <span className="relative text-cyan-300 text-xs font-mono">{ship.name}</span>
                  )}
                </div>
              </div>
              {STATIONS.map((station) => {
                const assignedCrew = assignments[station.name] ?? '';
                const StationIcon = station.icon;
                const availableCrew = CREW_MEMBERS.filter((member) =>
                  !Object.entries(assignments).some(([otherStation, currentCrew]) => otherStation !== station.name && currentCrew === member),
                );
                return (
                  <article
                    key={station.name}
                    className={`ev-panel relative min-h-48 rounded-xl border p-4 transition-all duration-300 lg:absolute lg:w-[30%] lg:min-h-[190px] lg:-translate-x-1/2 lg:-translate-y-1/2 ${station.position}`}
                    style={{
                      borderColor: assignedCrew ? station.color : `${station.color}45`,
                      boxShadow: assignedCrew ? `0 0 24px ${station.color}30, inset 0 0 20px ${station.color}10` : undefined,
                    }}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        <div
                          className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border transition-all duration-300"
                          style={{
                            color: station.color,
                            borderColor: assignedCrew ? `${station.color}bb` : `${station.color}40`,
                            backgroundColor: assignedCrew ? `${station.color}24` : `${station.color}08`,
                            filter: assignedCrew ? `drop-shadow(0 0 8px ${station.color}80)` : 'saturate(0.35)',
                          }}
                        >
                          <StationIcon className="h-6 w-6" />
                        </div>
                        <div className="min-w-0">
                          <span className="block text-[10px] font-mono uppercase tracking-wider text-slate-500">Ship Station</span>
                          <h3 className="truncate text-base font-display font-black uppercase" style={{ color: assignedCrew ? station.color : '#cbd5e1' }}>
                            {station.name}
                          </h3>
                        </div>
                      </div>
                      <span
                        className="rounded-full border px-2 py-1 text-[9px] font-mono font-bold uppercase tracking-wider"
                        style={{
                          color: assignedCrew ? station.color : '#64748b',
                          borderColor: assignedCrew ? `${station.color}70` : '#334155',
                          backgroundColor: assignedCrew ? `${station.color}18` : 'transparent',
                        }}
                      >
                        {assignedCrew ? 'Manned' : 'Unmanned'}
                      </span>
                    </div>

                    <div
                      className="mt-4 flex min-h-16 items-center gap-3 rounded-lg border border-dashed px-3 py-2 transition-all duration-300"
                      style={{
                        borderColor: assignedCrew ? `${station.color}80` : '#334155',
                        backgroundColor: assignedCrew ? `${station.color}12` : 'rgba(2,6,23,0.55)',
                      }}
                    >
                      <CircleUserRound
                        className="h-8 w-8 shrink-0 transition-all duration-300"
                        style={{
                          color: assignedCrew ? station.color : '#475569',
                          filter: assignedCrew ? `drop-shadow(0 0 8px ${station.color})` : 'saturate(0.2)',
                        }}
                      />
                      <label className="min-w-0 flex-1 text-[10px] font-mono uppercase text-slate-400">
                        Character Card
                        <select
                          value={assignedCrew}
                          onChange={(event) => updateAssignment(station.name, event.target.value)}
                          className="mt-1 w-full rounded border border-slate-700 bg-slate-950 px-2 py-2 text-xs font-bold text-slate-200"
                          aria-label={`Assign character to ${station.name}`}
                        >
                          <option value="">Empty slot</option>
                          {availableCrew.map((member) => (
                            <option key={member} value={member}>
                              {member}
                            </option>
                          ))}
                        </select>
                      </label>
                    </div>

                    <div className="mt-3 flex items-center gap-2 border-t border-slate-800 pt-2 text-[10px] font-mono text-slate-500">
                      {assignedCrew ? (
                        <>
                          <Sparkles className="h-3.5 w-3.5" style={{ color: station.color }} />
                          <span className="truncate" style={{ color: station.color }}>{assignedCrew}</span>
                        </>
                      ) : (
                        <span className="text-slate-600">AWAITING CREW ASSIGNMENT</span>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          </div>

          <div className="flex flex-wrap justify-center gap-x-4 gap-y-2 pt-2 border-t border-slate-800">
            {STATIONS.map((station) => (
              <span key={station.name} className="flex items-center gap-1.5 text-[10px] font-mono text-slate-400">
                <span className="w-2 h-2 rounded-full" style={{ backgroundColor: station.color }} />
                {station.name}
              </span>
            ))}
          </div>
        </section>

        <section className="ev-panel rounded-xl p-4 sm:p-5 border border-dashed border-violet-500/40 space-y-3">
          <div className="flex items-start gap-3">
            <ClipboardList className="w-5 h-5 text-violet-300 mt-0.5 shrink-0" />
            <div>
              <span className="text-xs font-mono font-bold uppercase tracking-widest text-violet-300">
                Character Creation &amp; Selection
              </span>
              <h2 className="text-lg font-display font-black text-slate-100 mt-1">
                Tabletop character rules not connected yet
              </h2>
              <p className="text-xs sm:text-sm text-slate-400 leading-relaxed mt-1">
                This section is reserved for creating, saving, and assigning crew using your tabletop game’s rules. The four cards above are layout placeholders until those rules are provided.
              </p>
            </div>
          </div>
          <button
            type="button"
            disabled
            className="ev-btn px-4 py-2 rounded text-xs font-mono inline-flex items-center gap-2 opacity-40 cursor-not-allowed"
            title="Character creation will be enabled when the tabletop rules are available"
          >
            <Plus className="w-4 h-4" />
            Create or Select Character
          </button>
        </section>
      </div>
    </div>
  );
};
