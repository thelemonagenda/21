import React, { useState } from 'react';
import { StellarObject, StarSystem, PlayerState, Commodity } from '../types/game';
import { COMMODITIES } from '../data/galaxyData';
import { sound } from '../audio/soundFx';
import { TrendingUp, TrendingDown, Package, AlertTriangle, ChevronDown } from 'lucide-react';

interface CommodityExchangeProps {
  planet: StellarObject;
  system: StarSystem;
  player: PlayerState;
  onBuyCommodity: (commodity: Commodity, amount: number, pricePerTon: number) => void;
  onSellCommodity: (commodity: Commodity, amount: number, pricePerTon: number) => void;
  onJettisonCargo: (commodity: Commodity, amount: number) => void;
}

export const CommodityExchange: React.FC<CommodityExchangeProps> = ({
  planet,
  system,
  player,
  onBuyCommodity,
  onSellCommodity,
  onJettisonCargo,
}) => {
  const [selectedCommodityId, setSelectedCommodityId] = useState<string>(COMMODITIES[0].id);
  const [selectedJettisonCommodityId, setSelectedJettisonCommodityId] = useState('');
  const [isMarketTerminalOpen, setIsMarketTerminalOpen] = useState(true);

  // Calculate current cargo usage
  const usedCargoTons = Object.values(player.cargo).reduce((sum, tons) => sum + tons, 0);
  const maxCargoTons = player.currentShip.cargoCapacity + 
    player.equippedOutfits.reduce((sum, o) => sum + (o.statMod.cargo || 0), 0);
  const freeCargoTons = Math.max(0, maxCargoTons - usedCargoTons);

  const getLocalPrice = (comm: Commodity): number => {
    const modifier = planet.commodityPriceModifiers[comm.id] || 1.0;
    return Math.round(comm.basePrice * modifier);
  };

  const selectedCommodity = COMMODITIES.find((c) => c.id === selectedCommodityId) || COMMODITIES[0];
  const selectedLocalPrice = getLocalPrice(selectedCommodity);
  const selectedHeldTons = player.cargo[selectedCommodity.id] || 0;
  const cargoUsagePercent = maxCargoTons > 0 ? Math.min(100, (usedCargoTons / maxCargoTons) * 100) : 0;
  const cargoManifest = COMMODITIES.filter((commodity) => (player.cargo[commodity.id] || 0) > 0);
  const selectedJettisonCommodity = cargoManifest.find(
    (commodity) => commodity.id === selectedJettisonCommodityId
  ) || cargoManifest[0];
  const selectedJettisonTons = selectedJettisonCommodity
    ? player.cargo[selectedJettisonCommodity.id] || 0
    : 0;

  // Max affordable within cargo space and player credits
  const maxCanBuy = Math.min(
    freeCargoTons,
    Math.floor(player.credits / selectedLocalPrice)
  );

  return (
    <div className="space-y-5 select-none">
      <button
        type="button"
        onClick={() => {
          sound.playSelect();
          setIsMarketTerminalOpen((open) => !open);
        }}
        className="ev-panel flex w-full items-center justify-between gap-3 rounded-xl border border-slate-800 p-4 text-left shadow-xl transition-colors hover:border-cyan-700 sm:p-5"
        aria-expanded={isMarketTerminalOpen}
      >
        <span>
          <span className="block text-xs font-mono font-bold uppercase tracking-wider text-slate-400">
            Interstellar Commodity Clearinghouse
          </span>
          <span className="mt-1 block text-xl sm:text-2xl font-display font-black text-slate-100">
            {planet.name} Market Terminal
          </span>
          <span className="mt-1 block text-xs font-mono text-slate-500">
            Select a commodity to review local pricing and trade cargo.
          </span>
        </span>
        <ChevronDown className={`h-5 w-5 shrink-0 text-cyan-300 transition-transform ${isMarketTerminalOpen ? 'rotate-180' : ''}`} />
      </button>

      <details open className="ev-panel rounded-xl border border-slate-800 shadow-xl group">
        <summary className="flex cursor-pointer list-none flex-wrap items-center justify-between gap-3 p-4 sm:p-5 [&::-webkit-details-marker]:hidden">
          <span className="flex items-center gap-2 text-sm font-mono font-bold uppercase tracking-wider text-emerald-300">
            <Package className="h-5 w-5" />
            Cargo Hold Manifest
            <ChevronDown className="h-4 w-4 transition-transform group-open:rotate-180" />
          </span>
          <span className="text-xs sm:text-sm font-mono font-bold tabular-nums text-slate-200">
            {usedCargoTons} / {maxCargoTons} tons · {freeCargoTons} free
          </span>
        </summary>
        <div className="border-t border-slate-800 p-4 sm:p-5">
          <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-center">
            <div>
              <div className="mb-1 flex justify-between gap-3 text-[10px] font-mono font-bold uppercase tracking-wider text-slate-400">
                <span>Ship capacity</span>
                <span>{Math.round(cargoUsagePercent)}% loaded</span>
              </div>
              <div
                className="h-3 overflow-hidden rounded-full border border-slate-700 bg-slate-950"
                role="progressbar"
                aria-label="Cargo hold usage"
                aria-valuemin={0}
                aria-valuemax={maxCargoTons}
                aria-valuenow={usedCargoTons}
              >
                <div
                  className={`h-full transition-all ${cargoUsagePercent >= 90 ? 'bg-rose-500' : 'bg-cyan-400'}`}
                  style={{ width: `${cargoUsagePercent}%` }}
                />
              </div>
            </div>
            <div className="text-left sm:text-right">
              <span className="block text-[10px] font-mono font-bold uppercase text-slate-500">Available credits</span>
              <span className="text-base font-mono font-black tabular-nums text-amber-300">{player.credits.toLocaleString()} Cr</span>
            </div>
          </div>
          {cargoManifest.length > 0 ? (
            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
              {cargoManifest.map((commodity) => {
                const amount = player.cargo[commodity.id] || 0;
                const share = usedCargoTons > 0 ? (amount / usedCargoTons) * 100 : 0;
                return (
                  <button
                    key={commodity.id}
                    type="button"
                    onClick={() => {
                      sound.playSelect();
                      setSelectedCommodityId(commodity.id);
                    }}
                    className={`rounded-lg border p-3 text-left transition-colors ${
                      selectedCommodityId === commodity.id
                        ? 'border-cyan-400 bg-cyan-950/50'
                        : 'border-slate-700 bg-slate-950/60 hover:border-slate-500'
                    }`}
                    aria-pressed={selectedCommodityId === commodity.id}
                  >
                    <span className="flex items-center justify-between gap-2 text-xs font-mono font-bold">
                      <span className="truncate text-slate-100">{commodity.name}</span>
                      <span className="shrink-0 tabular-nums text-amber-300">{amount} t</span>
                    </span>
                    <span className="mt-2 block h-1.5 overflow-hidden rounded-full bg-slate-800">
                      <span className="block h-full rounded-full bg-emerald-400" style={{ width: `${share}%` }} />
                    </span>
                    <span className="mt-1 block text-[10px] font-mono text-slate-500">{share.toFixed(0)}% of loaded cargo · click to trade</span>
                  </button>
                );
              })}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-slate-700 bg-slate-950/50 p-5 text-center">
              <p className="text-sm font-mono font-bold text-slate-300">Cargo hold is empty</p>
              <p className="mt-1 text-xs text-slate-500">Purchased commodities will appear here. Select a cargo entry to trade it.</p>
            </div>
          )}
        </div>
      </details>

      <section className="ev-panel space-y-3 rounded-xl border border-slate-800 p-4 shadow-xl sm:p-5">
        <div>
          <h3 className="text-sm font-mono font-bold uppercase tracking-wider text-amber-300">
            Jettison Cargo
          </h3>
          <p className="mt-1 text-xs text-slate-400">
            Dump cargo from the hold. Jettisoned cargo has no resale value.
          </p>
        </div>
        <label className="block space-y-1 text-xs font-mono font-bold uppercase text-slate-400">
          <span>Select cargo to jettison</span>
          <select
            value={selectedJettisonCommodity?.id || ''}
            onChange={(event) => setSelectedJettisonCommodityId(event.target.value)}
            disabled={cargoManifest.length === 0}
            className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm font-sans font-normal normal-case text-slate-100 disabled:cursor-not-allowed disabled:opacity-50"
          >
            {cargoManifest.length === 0 ? (
              <option value="">Cargo hold is empty</option>
            ) : (
              cargoManifest.map((commodity) => (
                <option key={commodity.id} value={commodity.id}>
                  {commodity.name} — {player.cargo[commodity.id]} T
                </option>
              ))
            )}
          </select>
        </label>
        <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
          {[10, 25, 100].map((quantity) => {
            const amount = Math.min(quantity, selectedJettisonTons);
            return (
              <button
                key={quantity}
                type="button"
                onClick={() => {
                  if (selectedJettisonCommodity && amount > 0) {
                    sound.playPortClick();
                    onJettisonCargo(selectedJettisonCommodity, amount);
                  }
                }}
                disabled={!selectedJettisonCommodity || amount < 1}
                className="ev-btn py-2.5 text-xs text-rose-300 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                title={`Jettison up to ${quantity} tons; currently able to jettison ${amount}`}
              >
                Jettison {quantity} T
              </button>
            );
          })}
        </div>
        {selectedJettisonCommodity && (
          <p className="text-[11px] font-mono text-slate-500">
            Selected: {selectedJettisonCommodity.name} · {selectedJettisonTons} T in hold
          </p>
        )}
      </section>

      {/* Contraband Customs Warning Banner */}
      {system.security === 'High' && (
        <div className="ev-panel-inset border border-amber-500/50 p-3.5 rounded-lg text-xs sm:text-sm text-amber-300 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-amber-400 shrink-0" />
          <span className="leading-relaxed">
            <strong>Confederation High Security Zone:</strong> Customs sweeps check cargo upon orbital departure. Contraband will incur heavy fines unless concealed in a sensor-shielded hold.
          </span>
        </div>
      )}

      {isMarketTerminalOpen && (
        <>
      <section className="ev-panel rounded-xl overflow-hidden shadow-xl">
        <div className="px-4 py-3 bg-slate-900 border-b border-slate-700 flex items-center justify-between text-xs font-mono font-bold text-slate-300 uppercase tracking-wider">
            <div className="flex items-center gap-2">
              <span>COMMODITY TYPE</span>
            </div>
            <div className="flex items-center gap-4 sm:gap-8">
              <span>LOCAL PRICE</span>
              <span>IN HOLD</span>
            </div>
          </div>

          <div className="divide-y divide-slate-800/80">
            {COMMODITIES.map((comm) => {
              const localPrice = getLocalPrice(comm);
              const held = player.cargo[comm.id] || 0;
              const isSelected = selectedCommodityId === comm.id;
              const priceDelta = localPrice - comm.basePrice;
              const isCheap = priceDelta < -10;
              const isExpensive = priceDelta > 10;

              return (
                <button
                  type="button"
                  key={comm.id}
                  onClick={() => {
                    sound.playSelect();
                    setSelectedCommodityId(comm.id);
                  }}
                  className={`w-full px-4 py-3 flex items-center justify-between text-xs sm:text-sm font-mono cursor-pointer transition-colors ${
                    isSelected
                      ? 'bg-cyan-950/60 border-l-4 border-cyan-400 shadow-inner'
                      : 'hover:bg-slate-900/60'
                  }`}
                  aria-pressed={isSelected}
                >
                  <div className="space-y-1 min-w-0 pr-3">
                    <div className="flex items-center gap-2">
                      <span className={`font-bold truncate ${isSelected ? 'text-cyan-300 text-base' : 'text-slate-100'}`}>
                        {comm.name}
                      </span>
                      {comm.isContraband && (
                        <span className="text-[10px] px-2 py-0.5 rounded bg-rose-950 text-rose-300 border border-rose-600 font-bold uppercase shrink-0">
                          Contraband
                        </span>
                      )}
                    </div>
                    <span className="text-xs text-slate-400 block">
                      Base Tariff: {comm.basePrice} Cr
                    </span>
                  </div>

                  <div className="flex items-center gap-4 sm:gap-8 text-right shrink-0">
                    <div>
                      <span className="font-black text-slate-100 tabular-nums text-sm sm:text-base block">{localPrice} Cr</span>
                      <div className="flex items-center justify-end gap-1 text-xs">
                        {isCheap ? (
                          <span className="text-emerald-400 font-bold flex items-center">
                            <TrendingDown className="w-3 h-3 inline mr-0.5" /> Bargain
                          </span>
                        ) : isExpensive ? (
                          <span className="text-amber-400 font-bold flex items-center">
                            <TrendingUp className="w-3 h-3 inline mr-0.5" /> High
                          </span>
                        ) : (
                          <span className="text-slate-400">Normal</span>
                        )}
                      </div>
                    </div>

                    <div className="w-16 text-right">
                      <span className={`font-black text-sm sm:text-base tabular-nums ${held > 0 ? 'text-amber-300' : 'text-slate-500'}`}>
                        {held} t
                      </span>
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
      </section>

        <div className="ev-panel rounded-xl p-4 sm:p-5 flex flex-col space-y-5 shadow-xl">
          <div className="space-y-4">
            <div className="border-b border-slate-700/80 pb-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-slate-400 block font-bold tracking-wider">SELECTED CARGO CONSIGNMENT</span>
              </div>
              <h3 className="text-lg sm:text-xl font-display font-black text-slate-100 uppercase mt-0.5">
                {selectedCommodity.name}
              </h3>
              <p className="text-xs sm:text-sm text-slate-200 font-sans mt-1.5 leading-relaxed">
                {selectedCommodity.description}
              </p>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs font-mono">
              <div className="ev-panel-inset p-3 rounded-lg">
                <span className="text-slate-400 block text-xs font-bold uppercase">UNIT BUY/SELL</span>
                <span className="text-amber-300 font-black text-base sm:text-lg tabular-nums mt-0.5 block">
                  {selectedLocalPrice} Cr / ton
                </span>
              </div>
              <div className="ev-panel-inset p-3 rounded-lg">
                <span className="text-slate-400 block text-xs font-bold uppercase">IN SHIP'S HOLD</span>
                <span className="text-slate-100 font-black text-base sm:text-lg tabular-nums mt-0.5 block">
                  {selectedHeldTons} tons
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons: Buy and Sell Controls with authentic EV push buttons */}
          <div className="space-y-4 pt-2">
            {/* BUY SECTION */}
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs font-mono uppercase text-slate-300 font-bold tracking-wider block">
                  Purchase Cargo (Hold Free: {freeCargoTons}t)
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[10, 25, 100].map((quantity) => {
                  const amount = Math.min(quantity, maxCanBuy);
                  return (
                    <button
                      key={quantity}
                      type="button"
                      onClick={() => {
                        if (amount > 0) {
                          sound.playCredit();
                          onBuyCommodity(selectedCommodity, amount, selectedLocalPrice);
                        }
                      }}
                      disabled={amount < 1}
                      className="ev-btn py-2.5 text-xs text-emerald-300 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      title={`Buy up to ${quantity} tons; currently able to buy ${amount}`}
                    >
                      Buy {quantity} T
                    </button>
                  );
                })}
              </div>
            </div>

            {/* SELL SECTION */}
            <div className="space-y-2 pt-2 border-t border-slate-700/80">
              <span className="text-xs font-mono uppercase text-slate-300 font-bold tracking-wider block">
                Offload / Sell Cargo (Held: {selectedHeldTons}t)
              </span>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                {[10, 25, 100].map((quantity) => {
                  const amount = Math.min(quantity, selectedHeldTons);
                  return (
                    <button
                      key={quantity}
                      type="button"
                      onClick={() => {
                        if (amount > 0) {
                          sound.playCredit();
                          onSellCommodity(selectedCommodity, amount, selectedLocalPrice);
                        }
                      }}
                      disabled={amount < 1}
                      className="ev-btn py-2.5 text-xs text-amber-300 hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                      title={`Sell up to ${quantity} tons; currently able to sell ${amount}`}
                    >
                      Sell {quantity} T
                    </button>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
        </>
      )}
    </div>
  );
};
