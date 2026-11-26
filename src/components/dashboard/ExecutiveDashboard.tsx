import React, { useState, useEffect, useCallback } from 'react';
import { adminApi } from '../../services/adminApi';
import type { DashboardMetrics } from '../../types/admin';

export const ExecutiveDashboard: React.FC<{ onNavigateToUsers: () => void }> = () => {
  const [metrics, setMetrics] = useState<DashboardMetrics | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadData = useCallback(async () => {
    try {
      const m = await adminApi.getMetrics();
      setMetrics(m);
    } catch (err) {
      console.error('Failed to load metrics:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadData();
    const interval = setInterval(loadData, 30000);
    return () => clearInterval(interval);
  }, [loadData]);

  // Genuine database figures from API
  const totalUsers = metrics?.total_users ?? 0;
  const plusUsers = metrics?.active_plus_users ?? 0;
  const proUsers = metrics?.active_pro_users ?? 0;
  const activeSubs = plusUsers + proUsers;
  const mrr = metrics?.estimated_mrr ?? (plusUsers * 20 + proUsers * 60);
  const capacityUsed = metrics?.daily_capacity_burn?.consumed_today ?? 0;
  const totalAllowance = metrics?.daily_capacity_burn?.total_allowance ?? ((totalUsers || 1) * 3000);
  const burnPct = metrics?.daily_capacity_burn?.burn_rate_pct ?? (totalAllowance > 0 ? Math.round((capacityUsed / totalAllowance) * 100) : 0);
  
  const ttsUsed = metrics?.monthly_tts_burn?.consumed_characters ?? 0;
  const ttsPool = metrics?.monthly_tts_burn?.total_monthly_pool ?? 1_000_000;
  const ttsPct = ttsPool > 0 ? Math.min(100, Math.round((ttsUsed / ttsPool) * 100)) : 0;

  // Real feature breakdown from database
  const chatUsage = metrics?.feature_breakdown?.chat ?? 0;
  const imageUsage = metrics?.feature_breakdown?.image_generation ?? 0;
  const editUsage = metrics?.feature_breakdown?.edits ?? 0;
  const docUsage = metrics?.feature_breakdown?.document_analysis ?? 0;
  const maxFeature = Math.max(chatUsage, imageUsage, editUsage, docUsage, 1);

  const formatTts = (chars: number) => {
    if (chars >= 1_000_000) return `${(chars / 1_000_000).toFixed(1)}M`;
    if (chars >= 1_000) return `${(chars / 1_000).toFixed(1)}k`;
    return chars.toLocaleString();
  };

  return (
    <div className="space-y-6">
      {/* 5 Top Metric Cards in a Row */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3.5">
        {/* Card 1: Total registered users */}
        <div className="bg-white dark:bg-[#131d1a] border border-slate-200 dark:border-[#1d2c26] rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-neutral-400 font-normal">
            Total registered users
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2 font-sans tabular-nums">
            {isLoading ? '...' : totalUsers.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 dark:text-neutral-500 mt-2">
            Authoritative profiles
          </div>
        </div>

        {/* Card 2: Active paid subscribers */}
        <div className="bg-white dark:bg-[#131d1a] border border-slate-200 dark:border-[#1d2c26] rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-neutral-400 font-normal">
            Active paid subscribers
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2 font-sans tabular-nums">
            {isLoading ? '...' : activeSubs.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 dark:text-neutral-500 mt-2">
            Plus {plusUsers.toLocaleString()} · Pro {proUsers.toLocaleString()}
          </div>
        </div>

        {/* Card 3: Monthly recurring revenue */}
        <div className="bg-white dark:bg-[#131d1a] border border-slate-200 dark:border-[#1d2c26] rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-neutral-400 font-normal">
            Monthly recurring revenue
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2 font-sans tabular-nums">
            {isLoading ? '...' : `$${mrr.toLocaleString()}`}
          </div>
          <div className="text-xs text-slate-400 dark:text-neutral-500 mt-2">
            MRR · Active tiers
          </div>
        </div>

        {/* Card 4: Daily AI capacity used today */}
        <div className="bg-white dark:bg-[#131d1a] border border-slate-200 dark:border-[#1d2c26] rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-neutral-400 font-normal">
            Daily AI capacity used today
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2 font-sans tabular-nums">
            {isLoading ? '...' : capacityUsed.toLocaleString()}
          </div>
          <div className="text-xs text-slate-400 dark:text-neutral-500 mt-2">
            units consumed
          </div>
        </div>

        {/* Card 5: Monthly speech (TTS) used */}
        <div className="bg-white dark:bg-[#131d1a] border border-slate-200 dark:border-[#1d2c26] rounded-xl p-5">
          <div className="text-xs text-slate-500 dark:text-neutral-400 font-normal">
            Monthly speech (TTS) used
          </div>
          <div className="text-2xl sm:text-3xl font-bold tracking-tight text-slate-900 dark:text-white mt-2 font-sans tabular-nums">
            {isLoading ? '...' : formatTts(ttsUsed)}
          </div>
          <div className="text-xs text-slate-400 dark:text-neutral-500 mt-2">
            characters this month
          </div>
        </div>
      </div>

      {/* Bottom Row: Real Database Metrics & Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Left Panel: Real Database Capacity Pool & Gateway Insights */}
        <div className="bg-white dark:bg-[#131d1a] border border-slate-200 dark:border-[#1d2c26] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-6">
            Capacity pool & tier telemetry
          </h2>

          <div className="space-y-5">
            {/* Daily Pool Consumption Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-800 dark:text-neutral-200 font-medium">Daily AI capacity pool burn</span>
                <span className="text-slate-600 dark:text-neutral-400 font-mono">
                  {capacityUsed.toLocaleString()} / {totalAllowance.toLocaleString()} ({burnPct}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#192622] h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#008f5a] dark:bg-[#00a86b] rounded-full transition-all duration-300" 
                  style={{ width: `${Math.max(1, Math.min(100, burnPct))}%` }} 
                />
              </div>
            </div>

            {/* Monthly TTS Speech Pool Bar */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-800 dark:text-neutral-200 font-medium">Monthly speech (TTS) pool quota</span>
                <span className="text-slate-600 dark:text-neutral-400 font-mono">
                  {ttsUsed.toLocaleString()} / {formatTts(ttsPool)} ({ttsPct}%)
                </span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#192622] h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#008f5a] dark:bg-[#00a86b] rounded-full transition-all duration-300" 
                  style={{ width: `${Math.max(1, Math.min(100, ttsPct))}%` }} 
                />
              </div>
            </div>

            {/* Plan Tier Distribution Breakdown */}
            <div className="pt-3 border-t border-slate-100 dark:border-[#1d2c26]">
              <span className="text-xs text-slate-500 dark:text-neutral-400 font-medium block mb-3">
                Active plan tier distribution
              </span>
              <div className="grid grid-cols-3 gap-3">
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0c1311] border border-slate-100 dark:border-[#22332c] text-center">
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400">Free Tier</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {Math.max(0, totalUsers - plusUsers - proUsers).toLocaleString()}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0c1311] border border-slate-100 dark:border-[#22332c] text-center">
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400">Plus Tier</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {plusUsers.toLocaleString()}
                  </div>
                </div>
                <div className="p-3 rounded-lg bg-slate-50 dark:bg-[#0c1311] border border-slate-100 dark:border-[#22332c] text-center">
                  <div className="text-[11px] text-slate-500 dark:text-neutral-400">Pro Tier</div>
                  <div className="text-lg font-bold text-slate-900 dark:text-white mt-0.5 font-mono">
                    {proUsers.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Right Panel: Capacity consumed today by feature */}
        <div className="bg-white dark:bg-[#131d1a] border border-slate-200 dark:border-[#1d2c26] rounded-xl p-6">
          <h2 className="text-sm font-semibold text-slate-900 dark:text-white mb-6">
            Capacity consumed today by feature
          </h2>

          <div className="space-y-5">
            {/* Chat */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-800 dark:text-neutral-200 font-medium">Chat</span>
                <span className="text-slate-600 dark:text-neutral-400 font-mono">{chatUsage.toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#192622] h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#008f5a] dark:bg-[#00a86b] rounded-full transition-all duration-300" 
                  style={{ width: `${Math.max(2, Math.round((chatUsage / maxFeature) * 100))}%` }} 
                />
              </div>
            </div>

            {/* Image generation */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-800 dark:text-neutral-200 font-medium">Image generation</span>
                <span className="text-slate-600 dark:text-neutral-400 font-mono">{imageUsage.toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#192622] h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#008f5a] dark:bg-[#00a86b] rounded-full transition-all duration-300" 
                  style={{ width: `${Math.max(2, Math.round((imageUsage / maxFeature) * 100))}%` }} 
                />
              </div>
            </div>

            {/* Edits */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-800 dark:text-neutral-200 font-medium">Edits</span>
                <span className="text-slate-600 dark:text-neutral-400 font-mono">{editUsage.toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#192622] h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#008f5a] dark:bg-[#00a86b] rounded-full transition-all duration-300" 
                  style={{ width: `${Math.max(2, Math.round((editUsage / maxFeature) * 100))}%` }} 
                />
              </div>
            </div>

            {/* Document analysis */}
            <div>
              <div className="flex items-center justify-between text-xs mb-1.5">
                <span className="text-slate-800 dark:text-neutral-200 font-medium">Document analysis</span>
                <span className="text-slate-600 dark:text-neutral-400 font-mono">{docUsage.toLocaleString()}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-[#192622] h-2 rounded-full overflow-hidden">
                <div 
                  className="h-full bg-[#008f5a] dark:bg-[#00a86b] rounded-full transition-all duration-300" 
                  style={{ width: `${Math.max(2, Math.round((docUsage / maxFeature) * 100))}%` }} 
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
