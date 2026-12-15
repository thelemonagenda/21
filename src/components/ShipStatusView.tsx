import React, { useState } from 'react';
import { PlayerState, StarSystem, StellarObject, OutfitItem } from '../types/game';
import { OUTFITS, SHIPS } from '../data/galaxyData';
import { sound } from '../audio/soundFx';
import { getArtworkUrl } from '../utils/artwork';
import {
  Anchor,
  Box,
  Crosshair,
  Edit3,
  Fuel,
  Gauge,
  Package,
  ShieldCheck,
  Ship as ShipIcon,
  Users,
  Wrench,
} from 'lucide-react';

interface ShipStatusViewProps {
  player: PlayerState;
  currentSystem: StarSystem;
  landedObject: StellarObject | null;
  onUpdatePilotInfo: (pilotName: string, shipName: string) => void;
  onAdjustDamage: (deltaShields: number, deltaArmor: number) => void;
}

interface SlotRackProps {
  title: string;
  capacity: number;
  maxCapacity: number;
  installed: OutfitItem[];
  icon: React.ReactNode;
  accent: string;
}

const MAX_GUN_SLOTS = Math.max(...SHIPS.map((ship) => ship.gunSlots));
const MAX_TURRET_SLOTS = Math.max(...SHIPS.map((ship) => ship.turretSlots));
const MAX_ENGINE_SLOTS = Math.max(...SHIPS.map((ship) => ship.engineSlots));
const MAX_FIGHTER_SLOTS = 8;

const NATIVE_FIGHTER_COMPLEMENTS: Record<string, { fighterId: string; count: number }> = {
  confed_cruiser: { fighterId: 'confed_patrol', count: 4 },
  rebel_cruiser: { fighterId: 'manta', count: 6 },
  kestrel: { fighterId: 'lightning', count: 2 },
};

const SlotRack: React.FC<SlotRackProps> = ({
  title,
  capacity,
  maxCapacity,
  installed,
  icon,
  accent,
}) => (
  <section className="ev-panel-inset p-4 rounded-xl space-y-3">
    <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
      <h3 className={`flex items-center gap-2 font-display font-bold uppercase text-sm ${accent}`}>
        {icon}
        {title}
      </h3>
      <span className={`font-mono font-bold text-sm ${accent}`}>{capacity} available</span>
    </div>
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
      {Array.from({ length: maxCapacity }, (_, index) => {
        const available = index < capacity;
        const outfit = installed[index];
        return (
          <div
            key={index}
            className={`min-h-20 rounded-lg border p-2 flex flex-col justify-between ${
              !available
                ? 'border-slate-800 bg-black/70 opacity-35 grayscale'
                : outfit
                ? 'border-cyan-700/70 bg-cyan-950/40'
                : 'border-slate-600 bg-slate-900/80 border-dashed'
            }`}
          >
            <span className="text-[10px] text-slate-400 font-mono uppercase">
              {title.replace(/s$/, '')} {index + 1}
            </span>
            <span className={`text-xs font-bold leading-tight ${outfit ? 'text-slate-100' : 'text-slate-500'}`}>
              {!available ? 'Unavailable' : outfit?.name ?? 'Empty mount'}
            </span>
          </div>
        );
      })}
    </div>
  </section>
);

interface IntegrityGaugeProps {
  title: string;
  icon: React.ReactNode;
  current: number;
  maximum: number;
  unit: string;
  onAdjust: (delta: number) => void;
}

const IntegrityGauge: React.FC<IntegrityGaugeProps> = ({
  title,
  icon,
  current,
  maximum,
  unit,
  onAdjust,
}) => {
  const percentage = maximum > 0 ? Math.max(0, Math.min(100, (current / maximum) * 100)) : 0;
  const level = percentage < 30
    ? { label: 'CRITICAL', color: 'bg-rose-500', text: 'text-rose-300', glow: 'shadow-rose-500/40' }
    : percentage < 70
    ? { label: 'CAUTION', color: 'bg-amber-400', text: 'text-amber-300', glow: 'shadow-amber-400/40' }
    : { label: 'NOMINAL', color: 'bg-emerald-400', text: 'text-emerald-300', glow: 'shadow-emerald-400/40' };

  return (
    <section className="ev-panel-inset p-4 sm:p-5 rounded-xl space-y-4">
      <div className="flex items-center justify-between gap-3">
        <h3 className="flex items-center gap-2 text-slate-100 font-display font-bold uppercase text-sm sm:text-base">
          {icon}
          {title}
        </h3>
        <span className={`font-mono font-bold text-xs ${level.text}`}>{level.label}</span>
      </div>
      <div className="flex items-baseline justify-between gap-2">
        <span className="font-display font-black text-2xl sm:text-3xl text-white tabular-nums">
          {current.toLocaleString()}
          <span className="text-slate-500 text-base sm:text-lg"> / {maximum.toLocaleString()}</span>
        </span>
        <span className="font-mono text-slate-300 text-sm">{unit}</span>
      </div>
      <div
        className="relative h-8 rounded-md overflow-hidden border border-slate-600 bg-slate-950"
        role="meter"
        aria-label={`${title} ${current} of ${maximum}`}
        aria-valuemin={0}
        aria-valuemax={maximum}
        aria-valuenow={current}
      >
        <div className="absolute inset-0 flex">
          <div className="w-[30%] bg-rose-950/70" />
          <div className="w-[40%] bg-amber-950/70" />
          <div className="flex-1 bg-emerald-950/70" />
        </div>
        <div
          className={`relative h-full ${level.color} shadow-lg ${level.glow} transition-[width] duration-300`}
          style={{ width: `${percentage}%` }}
        />
        <div className="absolute inset-0 flex items-center justify-between px-2 text-[9px] font-mono font-bold tracking-widest text-white/80">
          <span>RED</span>
          <span>YELLOW</span>
          <span>GREEN</span>
        </div>
      </div>
      <div className="grid grid-cols-3 sm:grid-cols-6 gap-1.5">
        {[-100, -25, -5, 5, 25, 100].map((delta) => (
          <button
            key={delta}
            type="button"
            disabled={(delta < 0 && current <= 0) || (delta > 0 && current >= maximum)}
            onClick={() => {
              sound.playSelect();
              onAdjust(delta);
            }}
            className={`ev-btn py-2 px-1 text-[10px] sm:text-xs font-mono font-bold disabled:opacity-30 disabled:cursor-not-allowed ${
              delta < 0 ? 'text-rose-300' : 'text-emerald-300'
            }`}
          >
            {delta > 0 ? '+' : ''}{delta}
          </button>
        ))}
      </div>
    </section>
  );
};

export const ShipStatusView: React.FC<ShipStatusViewProps> = ({
  player,
  currentSystem,
  landedObject,
  onUpdatePilotInfo,
  onAdjustDamage,
}) => {
  const [isEditingNames, setIsEditingNames] = useState(false);
  const [pilotName, setPilotName] = useState(player.pilotName);
  const [shipName, setShipName] = useState(player.shipName);

  const usedCargo = Object.values(player.cargo).reduce((sum, amount) => sum + amount, 0);
  const maxCargo = player.currentShip.cargoCapacity +
    player.equippedOutfits.reduce((sum, outfit) => sum + (outfit.statMod.cargo || 0), 0);
  const ship = player.currentShip;
  const fighterBay = OUTFITS.find((outfit) => outfit.id === 'fighter_bay');
  const fighterBayInstalled = player.equippedOutfits.some((outfit) => outfit.id === 'fighter_bay');
  const nativeComplement = NATIVE_FIGHTER_COMPLEMENTS[ship.id];
  const nativeFighter = nativeComplement
    ? SHIPS.find((fighter) => fighter.id === nativeComplement.fighterId)
    : undefined;
  const hawk = SHIPS.find((fighter) => fighter.id === 'hawk');
  const fighterEntries = [
    ...(nativeComplement && nativeFighter
      ? Array.from({ length: nativeComplement.count }, () => nativeFighter)
      : []),
    ...(fighterBayInstalled && hawk ? [hawk, hawk] : []),
  ];
  const displayedFighterSlots = Math.max(
    MAX_FIGHTER_SLOTS,
    fighterEntries.length
  );
  const internalOutfits = player.equippedOutfits.filter((outfit) => outfit.slotType === 'internal');

  const handleSaveNames = () => {
    sound.playClick(700);
    onUpdatePilotInfo(pilotName, shipName);
    setIsEditingNames(false);
  };

  return (
    <div className="w-full h-full bg-slate-950 p-3 sm:p-5 md:p-6 pb-20 md:pb-6 overflow-y-auto no-scrollbar select-none">
      <div className="max-w-7xl mx-auto space-y-5">
        <section className="ev-panel rounded-2xl p-4 sm:p-6 shadow-2xl grid grid-cols-1 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.5fr)] gap-5">
          <div className="ev-panel-inset rounded-xl min-h-64 sm:min-h-80 flex items-center justify-center overflow-hidden relative">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(8,145,178,0.22),transparent_68%)]" />
            {ship.image ? (
              <img
                src={getArtworkUrl(ship.image, 'large')}
                alt={`${ship.name} ship artwork`}
                className="relative z-10 w-full h-64 sm:h-80 object-contain drop-shadow-[0_0_24px_rgba(34,211,238,0.35)]"
              />
            ) : (
              <ShipIcon className="relative z-10 w-40 h-40 text-cyan-500/70" />
            )}
            <span className="absolute bottom-3 left-4 text-[10px] font-mono uppercase tracking-[0.25em] text-cyan-300/70">
              Vessel silhouette · {ship.modelClass}
            </span>
          </div>

          <div className="space-y-4 min-w-0">
            <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 border-b border-slate-700/80 pb-4">
              <div className="min-w-0">
                <span className="text-xs font-mono text-cyan-400 uppercase tracking-widest block font-bold">
                  VESSEL REGISTRATION &amp; PILOT DOSSIER
                </span>
                {isEditingNames ? (
                  <div className="flex flex-col sm:flex-row flex-wrap gap-2 pt-2">
                    <input
                      type="text"
                      value={pilotName}
                      onChange={(event) => setPilotName(event.target.value)}
                      placeholder="Pilot Name"
                      className="ev-panel-inset px-3 py-2 rounded text-sm text-slate-100 font-display"
                    />
                    <input
                      type="text"
                      value={shipName}
                      onChange={(event) => setShipName(event.target.value)}
                      placeholder="Ship Name"
                      className="ev-panel-inset px-3 py-2 rounded text-sm text-slate-100 font-display"
                    />
                    <button onClick={handleSaveNames} className="ev-btn-cyan px-4 py-2 text-xs font-bold">
                      Save
                    </button>
                  </div>
                ) : (
                  <div className="flex items-center gap-3 pt-1">
                    <div className="min-w-0">
                      <h1 className="text-2xl sm:text-3xl font-display font-black text-slate-100 uppercase tracking-wide truncate">
                        {player.shipName}
                      </h1>
                      <span className="text-xs sm:text-sm font-mono text-slate-300 block truncate">
                        Commanded by <strong className="text-amber-300">{player.pilotName}</strong>
                      </span>
                    </div>
                    <button
                      onClick={() => setIsEditingNames(true)}
                      className="ev-btn p-2 text-slate-300 hover:text-cyan-300"
                      title="Edit Callnames"
                    >
                      <Edit3 className="w-4 h-4" />
                    </button>
                  </div>
                )}
                <p className="mt-2 text-xs font-mono text-cyan-200">
                  {ship.name} · {ship.role} · {ship.manufacturer}
                </p>
              </div>
              <div className="ev-panel-inset grid grid-cols-2 gap-x-5 gap-y-2 px-4 py-3 rounded-lg text-xs font-mono shrink-0">
                <div>
                  <span className="text-slate-500 block uppercase text-[10px]">System</span>
                  <span className="text-cyan-300 font-bold">{currentSystem.name}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase text-[10px]">Location</span>
                  <span className="text-amber-300 font-bold">{landedObject?.name ?? 'In Orbit'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase text-[10px]">Fuel</span>
                  <span className="text-slate-100 font-bold">{player.currentFuel} / {ship.fuelCapacity}</span>
                </div>
                <div>
                  <span className="text-slate-500 block uppercase text-[10px]">Cargo</span>
                  <span className="text-slate-100 font-bold">{usedCargo} / {maxCargo} t</span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2 text-xs font-mono font-bold text-cyan-300 uppercase tracking-widest">
              <Gauge className="w-4 h-4" />
              Hull &amp; Shield Integrity
            </div>
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              <IntegrityGauge
                title="Deflector Shields"
                icon={<ShieldCheck className="w-5 h-5 text-cyan-300" />}
                current={player.currentShields}
                maximum={ship.baseShields}
                unit="SHD"
                onAdjust={(delta) => onAdjustDamage(delta, 0)}
              />
              <IntegrityGauge
                title="Hull Armor"
                icon={<Wrench className="w-5 h-5 text-amber-300" />}
                current={player.currentArmor}
                maximum={ship.baseArmor}
                unit="ARM"
                onAdjust={(delta) => onAdjustDamage(0, delta)}
              />
            </div>
          </div>
        </section>

        <section className="ev-panel p-4 sm:p-5 rounded-xl space-y-4 shadow-xl">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-700/80 pb-3">
            <div>
              <span className="text-xs font-mono text-cyan-400 uppercase tracking-wider block font-bold">
                WEAPON &amp; OUTFIT HARDPOINTS
              </span>
              <h2 className="text-lg font-display font-black text-slate-100 uppercase">Mount Configuration</h2>
            </div>
            <span className="text-[10px] font-mono text-slate-400">Slots shown to fleet maximum; unavailable mounts are greyed out</span>
          </div>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-3">
            <SlotRack
              title="Gun Mounts"
              capacity={ship.gunSlots}
              maxCapacity={MAX_GUN_SLOTS}
              installed={player.equippedOutfits.filter((outfit) => outfit.slotType === 'gun')}
              icon={<Crosshair className="w-4 h-4" />}
              accent="text-cyan-300"
            />
            <SlotRack
              title="Turrets"
              capacity={ship.turretSlots}
              maxCapacity={MAX_TURRET_SLOTS}
              installed={player.equippedOutfits.filter((outfit) => outfit.slotType === 'turret')}
              icon={<Anchor className="w-4 h-4" />}
              accent="text-amber-300"
            />
            <SlotRack
              title="Engine Mounts"
              capacity={ship.engineSlots}
              maxCapacity={MAX_ENGINE_SLOTS}
              installed={player.equippedOutfits.filter((outfit) => outfit.slotType === 'engine')}
              icon={<Fuel className="w-4 h-4" />}
              accent="text-emerald-300"
            />
          </div>

          <div className="ev-panel-inset p-4 rounded-xl space-y-3">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
              <h3 className="flex items-center gap-2 text-violet-300 font-display font-bold uppercase text-sm">
                <Package className="w-4 h-4" /> Installed Internal Outfits
              </h3>
              <span className="text-xs font-mono text-slate-400">{internalOutfits.length} fitted</span>
            </div>
            {internalOutfits.length > 0 ? (
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-2">
                {internalOutfits.map((outfit, index) => (
                  <div key={`${outfit.id}-${index}`} className="ev-panel p-3 rounded-lg min-h-20 flex flex-col justify-between">
                    <span className="text-[10px] text-violet-300 uppercase font-mono">Internal Outfit</span>
                    <span className="text-xs text-slate-100 font-bold">{outfit.name}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-500 font-mono">No internal outfits currently installed.</p>
            )}
          </div>
        </section>

        <section className="ev-panel p-4 sm:p-5 rounded-xl space-y-4 shadow-xl">
          <div className="flex flex-wrap items-end justify-between gap-2 border-b border-slate-700/80 pb-3">
            <div>
              <span className="text-xs font-mono text-amber-300 uppercase tracking-wider block font-bold">
                SHIPBORNE FIGHTER COMPLEMENT
              </span>
              <h2 className="text-lg font-display font-black text-slate-100 uppercase">Fighter Bay &amp; Launch Slots</h2>
            </div>
            <span className={`text-xs font-mono font-bold ${fighterEntries.length ? 'text-emerald-300' : 'text-slate-500'}`}>
              {fighterEntries.length} / {displayedFighterSlots} fighter craft
            </span>
          </div>
          <div className="grid grid-cols-1 lg:grid-cols-[220px_minmax(0,1fr)] gap-4">
            <div className="ev-panel-inset min-h-52 rounded-xl flex flex-col items-center justify-center p-4 relative overflow-hidden">
              <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(217,119,6,0.2),transparent_70%)]" />
              {fighterBay?.image ? (
                <img
                  src={getArtworkUrl(fighterBay.image, 'large')}
                  alt="Fighter bay artwork"
                  className="relative z-10 w-32 h-32 object-contain drop-shadow-[0_0_18px_rgba(251,191,36,0.35)]"
                />
              ) : (
                <Box className="relative z-10 w-24 h-24 text-amber-400" />
              )}
              <span className="relative z-10 mt-2 text-xs font-display font-bold text-amber-200 uppercase">
                Fighter Bay
              </span>
              <span className={`relative z-10 mt-1 text-[10px] font-mono ${fighterBayInstalled ? 'text-emerald-300' : 'text-slate-500'}`}>
                {fighterBayInstalled ? 'AFTERMARKET BAY INSTALLED' : nativeComplement ? 'INTEGRAL CARRIER CAPACITY' : 'NO BAY INSTALLED'}
              </span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 xl:grid-cols-4 gap-2">
              {Array.from({ length: displayedFighterSlots }, (_, index) => {
                const fighter = fighterEntries[index];
                return (
                  <div
                    key={index}
                    className={`min-h-40 rounded-xl border p-3 flex flex-col items-center justify-between text-center ${
                      fighter
                        ? 'border-amber-700/70 bg-amber-950/30'
                        : 'border-slate-800 bg-black/60 border-dashed opacity-40 grayscale'
                    }`}
                  >
                    {fighter?.image ? (
                      <img
                        src={getArtworkUrl(fighter.image, 'thumbnail')}
                        alt={`${fighter.name} fighter`}
                        className="w-20 h-20 object-contain"
                      />
                    ) : (
                      <ShipIcon className="w-14 h-14 text-slate-600" />
                    )}
                    <div>
                      <span className="block text-[10px] font-mono uppercase text-slate-500">
                        Fighter Slot {index + 1}
                      </span>
                      <span className={`block text-xs font-bold mt-1 ${fighter ? 'text-amber-200' : 'text-slate-600'}`}>
                        {fighter?.name ?? 'Unavailable / Empty'}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
          {fighterBayInstalled && !nativeComplement && (
            <p className="text-[10px] text-slate-400 font-mono">
              Installed Fighter Bay outfit provides capacity for two Hawk light fighters.
            </p>
          )}
          {nativeComplement && (
            <p className="text-[10px] text-slate-400 font-mono">
              Native complement is based on this vessel’s Escape Velocity ship profile.
            </p>
          )}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <div className="ev-panel p-4 rounded-xl space-y-3 text-xs font-mono shadow-md">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
              <span className="text-slate-200 font-bold flex items-center gap-1.5 text-sm">
                <Package className="w-4 h-4 text-emerald-400" /> Cargo Hold
              </span>
              <span className="text-amber-300 font-bold">{usedCargo} / {maxCargo} t</span>
            </div>
            {Object.keys(player.cargo).length === 0 ? (
              <span className="text-slate-400 italic block py-2">Hold is currently empty</span>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
                {Object.entries(player.cargo).map(([commodityId, tons]) => (
                  <div key={commodityId} className="flex justify-between py-0.5 text-slate-200">
                    <span className="capitalize">{commodityId.replace('_', ' ')}</span>
                    <strong className="text-amber-300">{tons} t</strong>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ev-panel p-4 rounded-xl space-y-3 text-xs font-mono shadow-md">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
              <span className="text-slate-200 font-bold flex items-center gap-1.5 text-sm">
                <Crosshair className="w-4 h-4 text-cyan-400" /> Mounted Outfits
              </span>
              <span className="text-cyan-300 font-bold">{player.equippedOutfits.length}</span>
            </div>
            {player.equippedOutfits.length === 0 ? (
              <span className="text-slate-400 italic block py-2">No outfits or weapons mounted</span>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
                {player.equippedOutfits.map((outfit, index) => (
                  <div key={`${outfit.id}-${index}`} className="flex justify-between items-center py-0.5 text-slate-200">
                    <span className="truncate">{outfit.name}</span>
                    <span className="text-slate-400 uppercase text-[10px] px-1.5 py-0.2 rounded bg-black/80 border border-slate-700 shrink-0">
                      {outfit.slotType}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="ev-panel p-4 rounded-xl space-y-3 text-xs font-mono shadow-md">
            <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
              <span className="text-slate-200 font-bold flex items-center gap-1.5 text-sm">
                <Users className="w-4 h-4 text-amber-400" /> Wingman Escorts
              </span>
              <span className="text-amber-300 font-bold">{player.escorts.length}</span>
            </div>
            {player.escorts.length === 0 ? (
              <span className="text-slate-400 italic block py-2">No wingmen currently under contract</span>
            ) : (
              <div className="space-y-1.5 max-h-36 overflow-y-auto no-scrollbar">
                {player.escorts.map((escort) => (
                  <div key={escort.id} className="flex justify-between py-0.5 text-slate-200">
                    <span className="truncate">{escort.name}</span>
                    <span className="text-amber-400 font-bold shrink-0">{escort.dailyWage} Cr/d</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </section>
      </div>
    </div>
  );
};
