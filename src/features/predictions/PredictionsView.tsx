import React, { useState } from 'react';
import { Prediction, User } from '../../types';
import { Target, TrendingUp, Plus, Clock } from 'lucide-react';

interface PredictionsViewProps {
  predictions: Prediction[];
  currentUser: User;
  onEnterPrediction: (predictionId: string, optionId: string, amountFP: number) => void;
  onOpenCreate: () => void;
}

export const PredictionsView: React.FC<PredictionsViewProps> = ({
  predictions,
  currentUser,
  onEnterPrediction,
  onOpenCreate,
}) => {
  const [stakeAmount, setStakeAmount] = useState<number>(50);
  const [selectedOption, setSelectedOption] = useState<{ predId: string; optId: string } | null>(null);

  const handleStake = (predId: string, optId: string) => {
    if (currentUser.fp < stakeAmount) {
      alert('Insufficient FP balance to place stake');
      return;
    }
    onEnterPrediction(predId, optId, stakeAmount);
    setSelectedOption(null);
  };

  return (
    <div className="flex flex-col gap-6 pb-16">
      {/* Header */}
      <div className="p-6 rounded-2xl bg-neutral-900 border border-neutral-800 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-[10px] uppercase tracking-[0.2em] text-amber-500 font-bold font-sans">
              Prediction Markets
            </span>
          </div>
          <h1 className="text-3xl font-black  uppercase tracking-tighter text-white">
            High-Conviction Forecasts
          </h1>
          <p className="text-xs text-neutral-400 mt-1 max-w-xl">
            Stake your FP on future outcomes. Win proportional pool payouts when events resolve.
          </p>
        </div>

        <button
          onClick={onOpenCreate}
          className="bg-[#f97316] hover:bg-[#ea580c] text-white px-5 py-2.5 rounded-xl font-black uppercase text-xs transition-all shadow-sm cursor-pointer"
        >
          + Create Market (+50 FP)
        </button>
      </div>

      {/* Markets Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {predictions.map((pred) => (
          <div
            key={pred.id}
            className="p-6 rounded-2xl bg-neutral-900/60 border border-neutral-800 hover:border-neutral-700 transition-all space-y-4 shadow-sm flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between text-xs font-mono mb-2">
                <span className="text-[10px] text-amber-400 font-bold uppercase">{pred.category}</span>
                <span className="text-[10px] text-neutral-500 flex items-center gap-1">
                  <Clock className="w-3 h-3" />
                  Resolves: {new Date(pred.resolutionDate).toLocaleDateString()}
                </span>
              </div>

              <h3 className="text-base sm:text-lg font-bold text-neutral-100 leading-snug">
                {pred.title}
              </h3>
              <p className="text-xs text-neutral-400 mt-1 leading-relaxed">
                {pred.description}
              </p>
            </div>

            <div className="space-y-3 pt-2">
              <div className="flex items-center justify-between text-xs font-mono">
                <span className="text-neutral-400">Total Pool Staked:</span>
                <span className="text-amber-400 font-bold">{pred.totalPoolFP.toLocaleString()} FP</span>
              </div>

              {/* Options */}
              <div className="space-y-2">
                {pred.options.map((opt) => {
                  const pct = Math.round((opt.totalStaked / (pred.totalPoolFP || 1)) * 100);
                  const isSelected = selectedOption?.predId === pred.id && selectedOption?.optId === opt.id;

                  return (
                    <div
                      key={opt.id}
                      onClick={() => setSelectedOption({ predId: pred.id, optId: opt.id })}
                      className={`p-3 rounded-xl border transition-all cursor-pointer space-y-1.5 ${
                        isSelected
                          ? 'bg-neutral-950 border-amber-500'
                          : 'bg-neutral-950/60 border-neutral-800/80 hover:border-neutral-700'
                      }`}
                    >
                      <div className="flex justify-between items-center text-xs font-mono">
                        <span className="font-bold text-white">{opt.text}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-neutral-400">{opt.multiplier}x Odds</span>
                          <span className="text-amber-400 font-bold">{pct}%</span>
                        </div>
                      </div>
                      <div className="h-1.5 w-full bg-neutral-900 rounded-full overflow-hidden">
                        <div className="h-full bg-amber-500" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Stake action if selected */}
              {selectedOption?.predId === pred.id && (
                <div className="p-3.5 rounded-xl bg-neutral-950 border border-amber-500/40 space-y-2">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="text-neutral-400">Stake Amount:</span>
                    <span className="text-white font-bold">{stakeAmount} FP</span>
                  </div>
                  <div className="flex items-center gap-2">
                    {[25, 50, 100, 250].map((amt) => (
                      <button
                        key={amt}
                        onClick={() => setStakeAmount(amt)}
                        className={`flex-1 py-1 rounded text-[11px] font-mono font-bold cursor-pointer ${
                          stakeAmount === amt ? 'bg-amber-500 text-black' : 'bg-neutral-900 text-neutral-400'
                        }`}
                      >
                        {amt}
                      </button>
                    ))}
                  </div>
                  <button
                    onClick={() => handleStake(pred.id, selectedOption.optId)}
                    className="w-full py-2 rounded-lg bg-white text-black hover:bg-amber-500 text-xs font-black uppercase tracking-wider transition-colors cursor-pointer"
                  >
                    Confirm Stake ({stakeAmount} FP)
                  </button>
                </div>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
