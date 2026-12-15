import React, { useState, useEffect } from 'react';
import { StellarObject, StarSystem, PlayerState, EscortWingman } from '../types/game';
import { SPACEPORT_RUMORS, ESCORT_WINGMEN } from '../data/galaxyData';
import { sound } from '../audio/soundFx';
import { 
  Wine, 
  ChevronRight, 
  ChevronLeft, 
  UserPlus, 
  Radio, 
  Check
} from 'lucide-react';

interface SpaceportBarProps {
  planet: StellarObject;
  system: StarSystem;
  player: PlayerState;
  onHireEscort: (escort: EscortWingman) => void;
  onDismissEscort: (escortId: string) => void;
  onSpendCredits: (amount: number) => void;
}

const MAX_LOCATION_TIPS = Math.min(5, SPACEPORT_RUMORS.length);

const getLocationTipCount = (planet: StellarObject, system: StarSystem) => {
  const locationProfile = [
    system.id,
    system.faction,
    system.security,
    system.techLevel,
    planet.id,
    planet.type,
    planet.imageType,
    planet.habitable ? 'habitable' : 'uninhabitable',
  ].join(':');
  const hash = [...locationProfile].reduce((value, character) => (value * 31 + character.charCodeAt(0)) >>> 0, 0);
  return Math.min(MAX_LOCATION_TIPS, 2 + (hash % 4));
};

export const SpaceportBar: React.FC<SpaceportBarProps> = ({
  planet,
  system,
  player,
  onHireEscort,
  onDismissEscort,
  onSpendCredits,
}) => {
  const [activeTab, setActiveTab] = useState<'rumors' | 'escorts' | 'shady'>('rumors');
  
  const [rumorState, setRumorState] = useState<{ tips: string[]; activeIndex: number }>({ tips: [], activeIndex: 0 });
  const [drinksBought, setDrinksBought] = useState(0);
  const { tips: overheardTips, activeIndex: activeTipIndex } = rumorState;
  const locationTipCount = getLocationTipCount(planet, system);
  const hasFreshRumors = overheardTips.length < locationTipCount;

  useEffect(() => {
    setRumorState({ tips: [], activeIndex: 0 });
    setDrinksBought(0);
  }, [planet.id, system.id, locationTipCount]);

  const handleNextTip = () => {
    if (overheardTips.length < 2) return;
    sound.playSelect();
    setRumorState((current) => ({
      ...current,
      activeIndex: (current.activeIndex + 1) % current.tips.length,
    }));
  };

  const handlePrevTip = () => {
    if (overheardTips.length < 2) return;
    sound.playSelect();
    setRumorState((current) => ({
      ...current,
      activeIndex: (current.activeIndex - 1 + current.tips.length) % current.tips.length,
    }));
  };

  const handleBuySynthAle = () => {
    if (player.credits >= 20 && hasFreshRumors) {
      sound.playCredit();
      onSpendCredits(20);
      setDrinksBought((prev) => prev + 1);

      const unseenRumors = SPACEPORT_RUMORS.filter((rumor) => !overheardTips.includes(rumor));
      const shuffled = [...unseenRumors].sort(() => 0.5 - Math.random());
      const newlyHeard = shuffled.slice(0, 1);
      setRumorState((current) => ({
        tips: [...current.tips, ...newlyHeard],
        activeIndex: current.tips.length,
      }));
    } else {
      sound.playAlert();
    }
  };

  return (
    <div className="space-y-4 sm:space-y-5 select-none w-full min-w-0">
      
      {/* ========================================================
          1. TOP LOCATION BAR: Clean, spacious panel with no redundant artwork
          ======================================================== */}
      <div className="ev-panel rounded-xl p-4 sm:p-5 shadow-xl border border-slate-800 bg-[#070b13]/98 flex flex-col gap-4">
        <div className="space-y-1.5 min-w-0">
          {/* Top metadata breadcrumb with fixed, clean text spacing */}
          <div className="flex flex-wrap items-center gap-2 text-xs font-mono text-amber-400 uppercase tracking-wider font-semibold">
            <span className="flex items-center gap-1.5">
              <Wine className="w-3.5 h-3.5 text-amber-400 shrink-0" />
              <span>{planet.name} Spaceport Cantina</span>
            </span>
            <span className="text-slate-600">·</span>
            <span className="text-slate-400 font-normal">{planet.name} Surface Facility</span>
          </div>

          {/* Main title */}
          <h2 className="text-xl sm:text-2xl font-display font-black text-slate-100 uppercase tracking-wide">
            {planet.name} Spaceport Bar
          </h2>

          {/* Operational purpose & jurisdiction tag */}
          <div className="text-xs font-mono text-slate-400 tracking-wide flex flex-wrap items-center gap-2">
            <span>Social &amp; Galactic Intel Exchange</span>
            <span className="text-slate-600">·</span>
            <span className="text-cyan-400">{system.faction} Core Sector</span>
          </div>
        </div>

        {/* Status indicator sits below the location title to keep it unobstructed. */}
        <div className="flex items-center justify-end gap-2 self-stretch">
          <div className="flex items-center gap-2 text-xs font-mono bg-black/80 px-3.5 py-2 rounded-lg border border-slate-800 text-slate-300 shadow-sm">
            <Radio className="w-4 h-4 text-amber-400 animate-pulse shrink-0" />
            <span className="font-bold text-amber-300">{locationTipCount}</span>
            <span className="text-slate-400">Patron Table{locationTipCount > 1 ? 's' : ''} Active</span>
          </div>
        </div>
      </div>

      {/* ========================================================
          2. BAR SUB-TABS
          ======================================================== */}
      <div className="grid grid-cols-1 gap-2 border-b border-slate-800 pb-3 text-xs sm:text-sm font-mono w-full">
        <button
          onClick={() => {
            sound.playMenu();
            setActiveTab('escorts');
          }}
          className={`px-3 py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-center w-full min-w-0 whitespace-normal leading-snug ${
            activeTab === 'escorts'
              ? 'ev-btn-amber shadow-md'
              : 'ev-btn text-slate-300 hover:text-white'
          }`}
        >
          <span>Hire Escorts ({player.escorts.length} Active)</span>
        </button>

        <button
          onClick={() => {
            sound.playMenu();
            setActiveTab('shady');
          }}
          className={`px-3 py-2.5 rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer text-center w-full min-w-0 whitespace-normal leading-snug ${
            activeTab === 'shady'
              ? 'ev-btn-amber shadow-md'
              : 'ev-btn text-slate-300 hover:text-white'
          }`}
        >
          <span>Backroom Contracts</span>
        </button>
      </div>

      {/* ========================================================
          3. TAB 1: OVERHEARD TIPS & SPACER LORE
          Wider box in the center under the title, with long horizontal button below
          ======================================================== */}
      {activeTab === 'rumors' && (
        <div className="space-y-4 w-full">
          <div className="ev-panel p-4 sm:p-6 rounded-xl space-y-4 shadow-xl border border-slate-800 bg-[#070b13]/98 w-full">
            
            {/* Top Diagnostic Title & Pager Navigation */}
            <div className="flex flex-wrap items-center justify-between gap-3 text-xs sm:text-sm font-mono text-slate-300 border-b border-slate-800/80 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="flex items-center gap-2 text-amber-300 font-bold">
                  <Wine className="w-4 h-4 text-amber-400" />
                  Overheard Spacer Intelligence
                </span>
                <span className="text-xs px-2 py-0.5 rounded bg-black border border-slate-700 text-slate-300">
                  {drinksBought > 0 ? `${drinksBought} Ale Rounds Bought` : 'Sober'}
                </span>
              </div>

              {overheardTips.length > 0 ? (
                <div className="flex items-center gap-2">
                  <button
                    onClick={handlePrevTip}
                    disabled={overheardTips.length < 2}
                    className="ev-btn px-2.5 py-1 text-xs text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Previous Overheard Tip"
                    aria-label="Previous tip"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                    <span>Prev</span>
                  </button>
                  <span className="px-2 text-xs sm:text-sm text-amber-300 font-bold font-mono">
                    Tip {activeTipIndex + 1} of {overheardTips.length}
                  </span>
                  <button
                    onClick={handleNextTip}
                    disabled={overheardTips.length < 2}
                    className="ev-btn px-2.5 py-1 text-xs text-slate-200 hover:text-white flex items-center gap-1 cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
                    title="Next Overheard Tip"
                    aria-label="Next tip"
                  >
                    <span>Next</span>
                    <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ) : (
                <span className="text-xs font-mono text-slate-500">
                  {overheardTips.length} of {locationTipCount} tips revealed
                </span>
              )}
            </div>

            {/* WIDER BOX IN THE CENTER UNDER THE TITLE FOR TIP TEXT */}
            <div
              className={`w-full min-h-[140px] sm:min-h-[160px] p-6 sm:p-8 ev-panel-inset rounded-xl border shadow-inner flex flex-col items-center justify-center text-center transition-all ${
                overheardTips.length > 0
                  ? 'border-amber-500/25 bg-black/70'
                  : 'border-slate-800 bg-black/40 opacity-55'
              }`}
              aria-live="polite"
              aria-label={overheardTips.length > 0 ? `Tip ${activeTipIndex + 1} of ${overheardTips.length}` : 'Tips hidden until a round is purchased'}
            >
              <div className="w-full max-w-3xl">
                {overheardTips.length > 0 && (
                  <p className="text-base sm:text-lg lg:text-xl text-amber-100 font-sans italic leading-relaxed text-center px-2 sm:px-6">
                    <span className="text-amber-400 font-serif font-black not-italic">“</span>
                    {overheardTips[activeTipIndex]}
                    <span className="text-amber-400 font-serif font-black not-italic">”</span>
                  </p>
                )}
              </div>

              {/* Multiple tips quick dots indicator */}
              {overheardTips.length > 1 && (
                <div className="flex items-center justify-center gap-1.5 mt-3 pt-2">
                  {overheardTips.map((_, i) => (
                    <button
                      key={i}
                      onClick={() => {
                        sound.playSelect();
                        setRumorState((current) => ({ ...current, activeIndex: i }));
                      }}
                      className={`h-1.5 rounded-full transition-all cursor-pointer ${
                        activeTipIndex === i 
                          ? 'w-6 bg-amber-400' 
                          : 'w-2 bg-slate-700 hover:bg-slate-500'
                      }`}
                      title={`Go to Tip ${i + 1}`}
                      aria-label={`Go to tip ${i + 1} of ${overheardTips.length}`}
                      aria-current={activeTipIndex === i ? 'true' : undefined}
                    />
                  ))}
                </div>
              )}
            </div>

            {/* LONG AND HORIZONTAL BUTTON ON THE BOTTOM BELOW THE TIP TEXT */}
            <div className="w-full pt-1 space-y-2">
              <button
                onClick={handleBuySynthAle}
                disabled={player.credits < 20 || !hasFreshRumors}
                className={`w-full py-3.5 sm:py-4 px-6 font-display font-black text-sm sm:text-base uppercase tracking-wider rounded-xl transition-all flex items-center justify-center cursor-pointer shadow-lg shadow-amber-950/40 border border-amber-500/60 ${
                  player.credits >= 20 && hasFreshRumors
                    ? 'ev-btn-amber text-slate-950 hover:brightness-110 active:scale-[0.99]'
                    : 'ev-btn opacity-50 text-slate-400 cursor-not-allowed'
                }`}
                title={hasFreshRumors ? 'Order a round of synth-ale to uncover new rumors' : 'All spacer rumors have been uncovered'}
              >
                <span className="max-w-3xl whitespace-normal text-center leading-snug">
                  {hasFreshRumors ? 'Buy Round of Synth-Ale (20 Cr) — Overhear Fresh Spacer Rumors' : 'All Spacer Rumors Uncovered'}
                </span>
              </button>

              <div className="flex flex-wrap items-center justify-between text-[11px] font-mono text-slate-400 px-1 gap-2">
                <span>Player Balance: <strong className="text-amber-300">{player.credits.toLocaleString()} Cr</strong></span>
                <span className="text-right">
                  {overheardTips.length} of {locationTipCount} location tips uncovered · {drinksBought} rounds purchased
                </span>
              </div>
            </div>
          </div>

          {/* Local planetary atmosphere flavor panels */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 text-xs font-mono">
            <div className="ev-panel p-4 rounded-lg space-y-1 bg-[#070b13]/90 border border-slate-800">
              <span className="text-cyan-400 uppercase text-xs font-bold block">LOCAL JURISDICTION</span>
              <span className="text-slate-100 font-semibold text-sm">{system.faction} Military Police</span>
              <p className="text-slate-300 font-sans text-xs sm:text-sm mt-1 leading-relaxed">
                {system.security === 'High'
                  ? 'Strict customs scans active at landing gates. Contraband will result in immediate impound fines.'
                  : system.security === 'Anarchy'
                  ? 'No law enforcement presence. Watch your back and keep your particle blasters charged.'
                  : 'Moderate patrols. Minor contraband checks on heavy freighters.'}
              </p>
            </div>

            <div className="ev-panel p-4 rounded-lg space-y-1 bg-[#070b13]/90 border border-slate-800">
              <span className="text-amber-400 uppercase text-xs font-bold block">SPACER ADVICE</span>
              <span className="text-amber-300 font-semibold text-sm">Hyperlane Navigation</span>
              <p className="text-slate-300 font-sans text-xs sm:text-sm mt-1 leading-relaxed">
                Refuel your hyperspace drive before launching. The bank or port authority refuels for nominal fees, or install a Solar Scoop for free recharge near stars.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================
          4. TAB 2: ESCORTS & MERCENARY WINGMEN (Anti-Clipping layout)
          ======================================================== */}
      {activeTab === 'escorts' && (
        <div className="space-y-4 w-full">
          <button
            type="button"
            onClick={() => setActiveTab('rumors')}
            className="ev-btn px-3 py-2 text-xs font-mono text-slate-300 hover:text-white cursor-pointer"
          >
            Back
          </button>
          <div className="text-xs sm:text-sm text-slate-300 font-mono ev-panel-inset p-3.5 rounded-lg border border-slate-800 flex items-center justify-between gap-3">
            <span>Hire mercenary combat pilots to fly in formation with your ship. Escorts assist in tabletop dogfights and deter pirate ambushes.</span>
          </div>

          <div className="grid grid-cols-1 gap-3.5 w-full">
            {ESCORT_WINGMEN.map((escort) => {
              const isHired = player.escorts.some((e) => e.id === escort.id);

              return (
                <div
                  key={escort.id}
                  className={`p-4 rounded-xl transition-all w-full min-w-0 ${
                    isHired
                      ? 'ev-panel border-2 border-emerald-500/60 shadow-lg bg-[#070b13]/98'
                      : 'ev-panel bg-[#070b13]/95 border border-slate-800'
                  }`}
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-3.5 w-full min-w-0">
                    <div className="space-y-1.5 min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display font-black text-base text-slate-100">{escort.name}</span>
                        <span className="text-xs font-mono text-cyan-300 font-bold">"{escort.callsign}"</span>
                        <span className="text-xs font-mono px-2 py-0.5 rounded bg-black border border-slate-700 text-slate-200">
                          {escort.shipModel}
                        </span>
                        {isHired && (
                          <span className="text-xs font-mono px-2 py-0.5 rounded bg-emerald-950/80 border border-emerald-500/60 text-emerald-300 flex items-center gap-1 font-bold">
                            <Check className="w-3 h-3" /> Hired
                          </span>
                        )}
                      </div>
                      <p className="text-xs sm:text-sm text-slate-300 font-sans italic leading-relaxed">
                        "{escort.dialogue}"
                      </p>
                    </div>

                    {/* Wage and Action Button - responsive wrapping so button never clips */}
                    <div className="flex flex-wrap items-center justify-between md:justify-end gap-3 pt-2 md:pt-0 border-t md:border-t-0 border-slate-800 shrink-0">
                      <div className="text-left md:text-right text-xs font-mono">
                        <span className="text-amber-300 font-black text-sm sm:text-base block">{escort.dailyWage} Cr</span>
                        <span className="text-slate-400 block text-xs">Per Jump Day</span>
                      </div>

                      {isHired ? (
                        <button
                          onClick={() => {
                            sound.playSelect();
                            onDismissEscort(escort.id);
                          }}
                          className="ev-btn py-2 px-3.5 text-xs text-rose-300 hover:text-white cursor-pointer whitespace-nowrap"
                        >
                          Dismiss Escort
                        </button>
                      ) : (
                        <button
                          onClick={() => {
                            if (player.credits >= escort.dailyWage) {
                              sound.playCredit();
                              onHireEscort(escort);
                            } else {
                              sound.playAlert();
                            }
                          }}
                          disabled={player.credits < escort.dailyWage}
                          className="ev-btn-cyan py-2.5 px-4 text-xs font-display font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer whitespace-nowrap shadow-md"
                        >
                          <UserPlus className="w-4 h-4 shrink-0" />
                          <span>Contract Escort</span>
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* ========================================================
          5. TAB 3: BACKROOM CONTACTS & CONTRACTS
          ======================================================== */}
      {activeTab === 'shady' && (
        <div className="space-y-4 w-full">
          <button
            type="button"
            onClick={() => setActiveTab('rumors')}
            className="ev-btn px-3 py-2 text-xs font-mono text-slate-300 hover:text-white cursor-pointer"
          >
            Back
          </button>
          <div className="ev-panel p-5 rounded-xl space-y-3.5 shadow-xl border border-slate-800 bg-[#070b13]/98">
            <div className="flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5">
                <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-ping shrink-0" />
                <h3 className="text-base font-display font-bold text-rose-400 uppercase tracking-wide">
                  Cloaked Figure in Corner Booth
                </h3>
              </div>
            </div>
            <p className="text-sm sm:text-base text-slate-200 font-sans leading-relaxed ev-panel-inset p-4 rounded-lg border border-slate-800/80">
              "Looking to make real credits, Captain? The Confederation tariffs in Sol bleed honest traders dry. 
              Load up on Unregistered Particle Blasters or Starlight Narcotics at Tartarus, slip past the radar net with a Sensor-Shielded Hold, and you will be wealthy enough to purchase a Kestrel Battlecruiser."
            </p>
            <div className="pt-2 text-xs sm:text-sm font-mono text-slate-300">
              Check the <span className="text-cyan-400 font-bold">Mission Board</span> for high-paying Covert Consignment contracts.
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
