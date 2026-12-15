import React from 'react';
import { Faction, StellarObject, StarSystem, PlayerState, Ship } from '../types/game';
import { SHIPS } from '../data/galaxyData';
import { sound } from '../audio/soundFx';
import { getArtworkUrl } from '../utils/artwork';
import { Shield, Zap, Package, Fuel, Crosshair, Compass, Check, AlertCircle } from 'lucide-react';

const factionRestrictedShips: Partial<Record<string, Faction>> = {
  manta: 'Rebellion',
  rebel_destroyer: 'Rebellion',
  rebel_cruiser: 'Rebellion',
  confed_gunboat: 'Confederation',
  confed_patrol: 'Confederation',
  confed_frigate: 'Confederation',
  confed_cruiser: 'Confederation',
} as const;

export const getAvailableShips = (system: StarSystem, planet: StellarObject) => {
  const techLevel = planet.shipyardTechLevel ?? system.techLevel;
  const specialTechLevels = planet.shipyardSpecialTechLevels ?? [];

  return [...SHIPS]
    .filter((ship) =>
      ship.id !== 'escape_pod'
      && ship.id !== 'alien_fighter'
      && ship.id !== 'alien_cruiser'
      && (!factionRestrictedShips[ship.id] || factionRestrictedShips[ship.id] === system.faction)
      && (ship.requiredTechLevel <= techLevel || specialTechLevels.includes(ship.requiredTechLevel))
    )
    .sort((a, b) => a.cost - b.cost);
};

interface ShipyardCatalogProps {
  ships: Ship[];
  currentShipId: string;
  selectedShipId: string;
  onSelectShip: (shipId: string) => void;
}

export const ShipyardCatalog: React.FC<ShipyardCatalogProps> = ({
  ships,
  currentShipId,
  selectedShipId,
  onSelectShip,
}) => (
  <section className="ev-panel space-y-3 rounded-xl border border-amber-700/50 bg-gradient-to-b from-amber-950/25 to-slate-950 p-3 shadow-xl sm:p-4">
    <div className="border-b border-amber-700/50 pb-2">
      <h3 className="font-mono text-xs font-bold uppercase tracking-wide text-slate-100">
        Available Hulls
      </h3>
      <p className="mt-1 text-[10px] font-mono text-amber-400">
        {ships.length} models · sorted by price
      </p>
    </div>
    <div className="grid grid-cols-5 gap-1 sm:gap-1.5">
      {ships.map((ship) => {
        const isSelected = selectedShipId === ship.id;
        const isCurrent = currentShipId === ship.id;

        return (
          <button
            type="button"
            key={ship.id}
            onClick={() => {
              sound.playSelect();
              onSelectShip(ship.id);
            }}
            title={`${ship.name}${isCurrent ? ' · Current ship' : ` · ${ship.cost.toLocaleString()} Cr`}`}
            className={`flex aspect-square min-w-0 flex-col items-center justify-center gap-1 rounded-md border-[0.5px] p-1 text-center transition-colors ${
              isSelected
                ? 'border-cyan-300 bg-cyan-950/60 shadow-[0_0_12px_rgba(6,182,212,0.3)]'
                : 'border-slate-700 bg-slate-950/80 hover:border-amber-500/70 hover:bg-slate-900'
            }`}
            aria-pressed={isSelected}
          >
            <span className={`line-clamp-2 w-full text-center font-display text-[8px] font-black uppercase leading-tight sm:text-[9px] ${isSelected ? 'text-cyan-300' : 'text-slate-100'}`}>
              {ship.name}
            </span>
            <span className="flex min-h-0 w-full flex-1 items-center justify-center overflow-hidden rounded border-[0.5px] border-cyan-900/60 bg-black/60 p-1">
              {ship.image ? (
                <img
                  src={getArtworkUrl(ship.image, 'thumbnail')}
                  alt={ship.name}
                  className="max-h-full max-w-full scale-[2] object-contain drop-shadow-[0_0_12px_rgba(34,211,238,0.35)]"
                />
              ) : (
                <span className="text-[10px] font-mono text-slate-500">No image</span>
              )}
            </span>
          </button>
        );
      })}
    </div>
  </section>
);

interface ShipyardProps {
  planet: StellarObject;
  system: StarSystem;
  player: PlayerState;
  onPurchaseShip: (newShip: Ship, netCost: number) => void;
  selectedShipId: string;
}

export const Shipyard: React.FC<ShipyardProps> = ({
  planet,
  system,
  player,
  onPurchaseShip,
  selectedShipId,
}) => {
  const availableShips = getAvailableShips(system, planet);
  const shipyardTechLevel = planet.shipyardTechLevel ?? system.techLevel;
  const selectedShip = SHIPS.find((s) => s.id === selectedShipId) || availableShips[0];

  // Calculate trade-in value (65% of current ship base value)
  const tradeInValue = Math.round(player.currentShip.cost * 0.65);
  const netCost = Math.max(0, selectedShip.cost - tradeInValue);
  const canAfford = player.credits >= netCost;
  const isCurrentShip = player.currentShip.id === selectedShip.id;

  // Cargo hold validation
  const currentCargoTons = Object.values(player.cargo).reduce((a, b) => a + b, 0);
  const cargoFits = currentCargoTons <= selectedShip.cargoCapacity;

  return (
    <div className="relative w-full min-w-0 space-y-4 select-none">
      <div className="ev-panel flex flex-wrap items-center justify-between gap-3 rounded-xl border border-cyan-700/50 bg-gradient-to-r from-cyan-950/70 via-slate-950 to-slate-950 p-4 shadow-lg sm:px-5">
        <div className="min-w-0 flex-1">
          <span className="block text-[10px] font-mono font-bold uppercase tracking-[0.18em] text-cyan-300">
            {planet.name} Naval Fabrication · Tier {shipyardTechLevel} Tech
          </span>
          <h2 className="mt-1 break-words text-xl sm:text-2xl font-display font-black uppercase tracking-wide text-slate-100">
            Interstellar Shipwrights &amp; Drydock
          </h2>
        </div>
      </div>

      <img
        src="/assets/landing/shipyard-drydock.png"
        alt=""
        aria-hidden="true"
        className="pointer-events-none absolute right-0 top-24 z-0 hidden h-[30rem] w-full object-contain opacity-90 lg:block"
      />

      {/* TOP MAIN SCREEN: Showcase of the Selected Ship in Authentic Escape Velocity Style */}
      <div className="ev-panel min-w-0 rounded-xl p-3 sm:p-4 md:p-5 space-y-4 shadow-2xl lg:mt-[31.25rem]">
        {/* Header Readout & Purchase Price Breakdown */}
        <div className="space-y-3 border-b border-slate-700/80 pb-4">
          <div className="min-w-0 space-y-2">
            <h3 className="w-full whitespace-nowrap text-xl font-display font-black uppercase tracking-wide text-cyan-200 sm:text-2xl xl:text-3xl">
              {selectedShip.name}
            </h3>
            <div className="flex flex-wrap items-center gap-2">
              <span className="max-w-full break-words rounded border border-rose-500/60 bg-rose-950 px-2.5 py-1 text-xs font-mono font-bold uppercase tracking-wider text-rose-200">
                {selectedShip.role}
              </span>
              {isCurrentShip && (
                <span className="max-w-full break-words rounded border border-amber-500/70 bg-amber-950 px-2.5 py-1 text-xs font-mono font-bold text-amber-200">
                  Current Active Vessel
                </span>
              )}
            </div>
            <p className="break-words text-xs font-mono text-slate-300 sm:text-sm">
              {selectedShip.modelClass} · Designed &amp; Fabricated by <strong className="text-slate-100">{selectedShip.manufacturer}</strong>
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-[10px] px-2.5 py-1 rounded bg-indigo-950 text-indigo-200 border border-indigo-500/60 font-mono font-bold uppercase">
                {selectedShip.name}
              </span>
              <span className="text-[10px] px-2.5 py-1 rounded bg-cyan-950 text-cyan-200 border border-cyan-500/60 font-mono font-bold uppercase">
                Tier {selectedShip.requiredTechLevel} Hull Specification
              </span>
            </div>
          </div>

          <div className="flex flex-wrap justify-end gap-2">
            <div className="w-full rounded-lg ev-panel-inset p-3 text-left sm:w-auto sm:min-w-48 sm:text-right">
              <span className="block text-xs font-mono uppercase tracking-wider text-slate-400">Base Purchase Cost</span>
              <span className="block text-lg font-mono font-black tabular-nums text-amber-400 sm:text-2xl">
                {selectedShip.cost.toLocaleString()} Cr
              </span>
            </div>
            <div className="w-full rounded-lg border border-emerald-500/40 bg-emerald-950/40 p-3 text-left font-mono sm:w-auto sm:min-w-48 sm:text-right">
              <span className="block text-xs uppercase tracking-wider text-slate-400">Trade-in Valuation</span>
              <span className="block text-lg font-black tabular-nums text-emerald-300 sm:text-2xl">
                +{tradeInValue.toLocaleString()} Cr
              </span>
              {!isCurrentShip && (
                <span className="mt-1 block border-t border-emerald-900/70 pt-1 text-xs sm:text-sm">
                  <span className="text-slate-400">Net Cost: </span>
                  <span className="font-bold tabular-nums text-emerald-300">{netCost.toLocaleString()} Cr</span>
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Center: Large Ship Visual & Description */}
        <div className="grid min-w-0 grid-cols-1 items-stretch gap-3 sm:gap-4">
          {/* Main Large Ship Visual Showcase (7 cols) */}
          <div className="ev-panel-inset relative min-w-0 rounded-xl overflow-hidden p-4 sm:p-5 flex flex-col items-center justify-between min-h-[220px] sm:min-h-[260px] border border-cyan-700/50 bg-[radial-gradient(ellipse_at_center,rgba(8,145,178,0.24)_0%,rgba(2,6,23,0.96)_72%)]">
            <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(6,182,212,0.18)_0%,transparent_75%)] pointer-events-none" />
            
            <div className="z-10 flex w-full flex-wrap items-center justify-between gap-2">
              <div className="max-w-full break-words rounded border border-cyan-700/60 bg-black/80 px-3 py-1.5 text-sm font-display font-black uppercase tracking-wide text-cyan-200 sm:text-base">
                {selectedShip.name}
              </div>

              <div className="max-w-full break-words rounded border border-rose-500/60 bg-rose-950/90 px-3 py-1.5 text-xs font-mono font-bold uppercase text-rose-200 sm:text-sm">
                {selectedShip.role}
              </div>
            </div>

            {selectedShip.image ? (
              <div className="my-4 flex w-full flex-1 items-center justify-center z-10">
                <img
                  src={getArtworkUrl(selectedShip.image, 'large')}
                  alt={selectedShip.name}
                  className="max-h-44 sm:max-h-52 w-full max-w-4xl object-contain drop-shadow-[0_0_32px_rgba(34,211,238,0.65)] transition-transform hover:scale-105 duration-300"
                  onError={(e) => {
                    (e.target as HTMLElement).style.display = 'none';
                  }}
                />
              </div>
            ) : (
              <div className="text-slate-400 font-mono text-sm py-16 z-10">
                [Vessel Visual Blueprint Linked via Port Subspace]
              </div>
            )}

            <div className="z-10 flex w-full flex-wrap items-center justify-between gap-2 border-t border-slate-800 pt-3 text-xs font-mono text-slate-300">
              <span className="min-w-0 break-words">Hull Classification: <strong className="text-slate-100">{selectedShip.modelClass}</strong></span>
              <span className="break-words text-cyan-300 font-bold">{selectedShip.manufacturer}</span>
            </div>
          </div>

          {/* Ship Lore & Specifications Column (5 cols) */}
          <div className="space-y-4">
            {/* Lore Log */}
            <div className="ev-panel-inset rounded-lg p-4 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-cyan-400 tracking-wider block font-bold">
                  SHIPWRIGHT TECHNICAL LOG
                </span>
              </div>
              <p className="text-sm sm:text-base text-slate-100 font-sans leading-relaxed">
                {selectedShip.description}
              </p>
            </div>

            {/* Specifications Grid with Generous Spacing and High Contrast */}
            <div className="grid min-w-0 grid-cols-1 gap-2 text-xs font-mono sm:grid-cols-2 xl:grid-cols-3">
              <div className="ev-panel-inset p-3 rounded-lg">
                <div className="flex items-center justify-between text-slate-300 text-xs font-bold mb-1">
                  <span>HULL ARMOR</span>
                  <Shield className="w-4 h-4 text-slate-400" />
                </div>
                <span className="text-slate-100 font-black text-base sm:text-lg tabular-nums block">
                  {selectedShip.baseArmor}
                </span>
                <span className="text-xs text-slate-400 font-mono block mt-0.5">
                  vs {player.currentShip.baseArmor} current
                </span>
              </div>

              <div className="ev-panel-inset p-3 rounded-lg">
                <div className="flex items-center justify-between text-cyan-300 text-xs font-bold mb-1">
                  <span>SHIELD RATING</span>
                  <Zap className="w-4 h-4 text-cyan-400" />
                </div>
                <span className="text-cyan-300 font-black text-base sm:text-lg tabular-nums block">
                  {selectedShip.baseShields}
                </span>
                <span className="text-xs text-slate-400 font-mono block mt-0.5">
                  vs {player.currentShip.baseShields} current
                </span>
              </div>

              <div className="ev-panel-inset p-3 rounded-lg">
                <div className="flex items-center justify-between text-amber-300 text-xs font-bold mb-1">
                  <span>CARGO HOLD</span>
                  <Package className="w-4 h-4 text-amber-400" />
                </div>
                <span className="text-amber-300 font-black text-base sm:text-lg tabular-nums block">
                  {selectedShip.cargoCapacity} Tons
                </span>
                <span className="text-xs text-slate-400 font-mono block mt-0.5">
                  vs {player.currentShip.cargoCapacity}t current
                </span>
              </div>

              <div className="ev-panel-inset p-3 rounded-lg">
                <div className="flex items-center justify-between text-emerald-300 text-xs font-bold mb-1">
                  <span>HYPERDRIVE FUEL</span>
                  <Fuel className="w-4 h-4 text-emerald-400" />
                </div>
                <span className="text-emerald-400 font-black text-base sm:text-lg tabular-nums block">
                  {selectedShip.fuelCapacity} Jumps
                </span>
                <span className="text-xs text-slate-400 font-mono block mt-0.5">
                  Standard tanks
                </span>
              </div>

              <div className="ev-panel-inset p-3 rounded-lg">
                <div className="flex items-center justify-between text-slate-300 text-xs font-bold mb-1">
                  <span>HARDPOINTS</span>
                  <Crosshair className="w-4 h-4 text-slate-400" />
                </div>
                <span className="text-slate-100 font-bold text-xs sm:text-sm tabular-nums block truncate">
                  {selectedShip.gunSlots} Gun · {selectedShip.turretSlots} Turret
                </span>
                <span className="text-xs text-slate-400 font-mono block mt-0.5">
                  Weapon mounts
                </span>
              </div>

              <div className="ev-panel-inset p-3 rounded-lg">
                <div className="flex items-center justify-between text-slate-300 text-xs font-bold mb-1">
                  <span>DYNAMICS</span>
                  <Compass className="w-4 h-4 text-slate-400" />
                </div>
                <span className="text-slate-100 font-bold text-xs sm:text-sm tabular-nums block">
                  {selectedShip.speed} Spd · {selectedShip.turnRate} Turn
                </span>
                <span className="text-xs text-slate-400 font-mono block mt-0.5">
                  Thrust rating
                </span>
              </div>
            </div>

            {/* Purchase Action Button */}
            <div className="pt-2">
              {isCurrentShip ? (
                <div className="ev-panel-inset p-3.5 rounded-lg text-center text-xs sm:text-sm font-mono text-emerald-300 flex items-center justify-center gap-2 border border-emerald-500/40 font-bold">
                  <Check className="w-5 h-5 text-emerald-400" />
                  <span>You are currently piloting this vessel.</span>
                </div>
              ) : (
                <div className="space-y-2">
                  {!cargoFits && (
                    <div className="p-2.5 bg-rose-950/80 border border-rose-600 rounded text-xs font-mono text-rose-200 flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
                      <span>Cargo exceeds hold ({currentCargoTons}t &gt; {selectedShip.cargoCapacity}t). Sell cargo first!</span>
                    </div>
                  )}

                  <button
                    onClick={() => {
                      if (canAfford && cargoFits) {
                        sound.playCredit();
                        onPurchaseShip(selectedShip, netCost);
                      } else {
                        sound.playAlert();
                      }
                    }}
                    disabled={!canAfford || !cargoFits}
                    className={`w-full py-3.5 px-5 font-display font-black text-sm sm:text-base rounded-lg transition-all flex items-center justify-center gap-2.5 ${
                      canAfford && cargoFits
                        ? 'ev-btn-amber shadow-xl cursor-pointer'
                        : 'ev-btn opacity-50 text-slate-400 cursor-not-allowed'
                    }`}
                  >
                    <span>
                      {!cargoFits
                        ? 'Cargo Exceeds New Hold (Sell Cargo)'
                        : canAfford
                        ? `Trade-In & Buy ${selectedShip.name} (${netCost.toLocaleString()} Cr)`
                        : `Need ${netCost.toLocaleString()} Cr (Short ${(netCost - player.credits).toLocaleString()} Cr)`}
                    </span>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>

    </div>
  );
};
