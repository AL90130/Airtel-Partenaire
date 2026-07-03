/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { motion } from 'motion/react';
import { Users, FileCheck, RefreshCw, Bell, ArrowUpRight, TrendingUp, Compass, LogIn } from 'lucide-react';
import { getTranslation, Language } from '../i18n';
import { User, UserRole, KYCRecord, SIMSwapRecord } from '../types';

interface DashboardProps {
  lang: Language;
  user: User;
  kycRecords: KYCRecord[];
  swapRecords: SIMSwapRecord[];
  onNavigate: (module: string) => void;
  notificationsCount: number;
}

export default function Dashboard({ lang, user, kycRecords, swapRecords, onNavigate, notificationsCount }: DashboardProps) {
  const [hoveredDay, setHoveredDay] = useState<number | null>(null);

  // Filter records based on role (Partners only see their own records)
  const isManager = user.role === UserRole.MANAGER;
  const filteredKyc = isManager ? kycRecords : kycRecords.filter(r => r.partnerId === user.partnerId);
  const filteredSwaps = isManager ? swapRecords : swapRecords.filter(r => r.partnerId === user.partnerId);

  // Stats calculation
  const totalOps = filteredKyc.length + filteredSwaps.length;
  
  // Today's operations
  const todayStr = new Date().toISOString().split('T')[0];
  const todayKyc = filteredKyc.filter(r => r.createdAt.startsWith(todayStr)).length;
  const todaySwaps = filteredSwaps.filter(r => r.createdAt.startsWith(todayStr)).length;
  const todayOps = todayKyc + todaySwaps;

  // Pending actions
  const pendingKyc = filteredKyc.filter(r => r.status === 'Pending').length;
  const pendingSwaps = filteredSwaps.filter(r => r.status === 'Pending').length;
  const pendingOps = pendingKyc + pendingSwaps;

  // Chart data calculations (last 7 days)
  const last7Days = Array.from({ length: 7 }, (_, i) => {
    const d = new Date();
    d.setDate(d.getDate() - (6 - i));
    return d.toISOString().split('T')[0];
  });

  const chartData = last7Days.map((date, idx) => {
    const kycCount = filteredKyc.filter(r => r.createdAt.startsWith(date)).length;
    const swapCount = filteredSwaps.filter(r => r.createdAt.startsWith(date)).length;
    const total = kycCount + swapCount;

    // Day label in localized format
    const dayObj = new Date(date);
    const options: Intl.DateTimeFormatOptions = { weekday: 'short' };
    const dayLabel = dayObj.toLocaleDateString(lang === 'FR' ? 'fr-FR' : lang === 'PT' ? 'pt-PT' : 'en-US', options);

    return {
      idx,
      date,
      label: dayLabel,
      kyc: kycCount,
      swaps: swapCount,
      total: total
    };
  });

  // SVG Chart Dimensions & Computations
  const chartHeight = 160;
  const chartWidth = 500;
  const paddingX = 40;
  const paddingY = 20;

  const maxVal = Math.max(...chartData.map(d => d.total), 5); // Fallback to 5 to avoid flat charts

  // Map coordinate helpers
  const getX = (idx: number) => paddingX + (idx / 6) * (chartWidth - paddingX * 2);
  const getY = (val: number) => chartHeight - paddingY - (val / maxVal) * (chartHeight - paddingY * 2);

  // Generate SVG path for trendline
  const linePath = chartData.reduce((path, d, i) => {
    const x = getX(i);
    const y = getY(d.total);
    return path + `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
  }, '');

  // Generate SVG path for filled area gradient
  const areaPath = linePath 
    ? `${linePath} L ${getX(6)} ${chartHeight - paddingY} L ${getX(0)} ${chartHeight - paddingY} Z`
    : '';

  return (
    <div className="space-y-6" id="dashboard-module">
      {/* Header Greeting Banner */}
      <div className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs flex flex-wrap justify-between items-center gap-4">
        <div>
          <h2 className="text-xl font-bold text-gray-900 tracking-tight">
            Airtel Partners • {user.fullName}
          </h2>
          <p className="text-xs text-gray-500 font-mono flex items-center gap-2 mt-1">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            Connecté en tant que <strong className="text-red-600 uppercase font-bold">{user.role}</strong> ({user.region})
          </p>
        </div>

        <div className="flex gap-2">
          {/* Main quick routes */}
          <button
            id="quick-kyc-btn"
            onClick={() => onNavigate('KYC')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-red-600 text-white font-medium text-xs rounded-xl hover:bg-red-700 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            + KYC Airtel
          </button>
          <button
            id="quick-swap-btn"
            onClick={() => onNavigate('SIM_SWAP')}
            className="flex items-center gap-1.5 px-3.5 py-2 bg-slate-950 text-white font-medium text-xs rounded-xl hover:bg-slate-800 active:scale-95 transition-all shadow-sm cursor-pointer"
          >
            + SIM Swap
          </button>
        </div>
      </div>

      {/* Main Stats Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Today's Ops */}
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-red-50 flex items-center justify-center text-red-600 shrink-0">
            <TrendingUp size={22} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-mono tracking-wider text-gray-500">
              {getTranslation('dailyOps', lang)}
            </p>
            <p className="text-2xl font-bold text-gray-900">{todayOps}</p>
            <p className="text-[10px] text-gray-400 font-mono mt-0.5">
              {todayKyc} KYC • {todaySwaps} Swap
            </p>
          </div>
        </div>

        {/* Card 2: Total Ops */}
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-blue-50 flex items-center justify-center text-blue-600 shrink-0">
            <FileCheck size={22} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-mono tracking-wider text-gray-500">
              {getTranslation('totalOps', lang)}
            </p>
            <p className="text-2xl font-bold text-gray-900">{totalOps}</p>
            <p className="text-[10px] text-gray-400 font-mono mt-0.5">
              Historique consolidé
            </p>
          </div>
        </div>

        {/* Card 3: Pending Valids */}
        <div className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs flex items-center gap-4">
          <div className="w-11 h-11 rounded-lg bg-amber-50 flex items-center justify-center text-amber-600 shrink-0">
            <RefreshCw className={pendingOps > 0 ? "animate-spin" : ""} size={22} style={{ animationDuration: '4s' }} />
          </div>
          <div>
            <p className="text-[10px] uppercase font-mono tracking-wider text-gray-500">
              {isManager ? "À valider (Manager)" : "Demandes en attente"}
            </p>
            <p className="text-2xl font-bold text-gray-900">{pendingOps}</p>
            <p className="text-[10px] text-gray-400 font-mono mt-0.5">
              {pendingKyc} KYC • {pendingSwaps} Swap
            </p>
          </div>
        </div>

        {/* Card 4: Alerts */}
        <div 
          onClick={() => onNavigate('NOTIFICATIONS')}
          className="bg-white rounded-xl border border-slate-100 p-4 shadow-2xs flex items-center gap-4 cursor-pointer hover:border-red-200 transition-colors"
        >
          <div className="w-11 h-11 rounded-lg bg-purple-50 flex items-center justify-center text-purple-600 shrink-0 relative">
            <Bell size={22} />
            {notificationsCount > 0 && (
              <span className="absolute -top-1 -right-1 bg-red-600 text-white font-bold text-[9px] w-4 h-4 rounded-full flex items-center justify-center animate-bounce">
                {notificationsCount}
              </span>
            )}
          </div>
          <div>
            <p className="text-[10px] uppercase font-mono tracking-wider text-gray-500">
              {getTranslation('recentNotifications', lang)}
            </p>
            <p className="text-2xl font-bold text-gray-900">{notificationsCount}</p>
            <p className="text-[10px] text-gray-400 font-mono mt-0.5 flex items-center gap-1">
              Voir les messages d'alerte <ArrowUpRight size={10} />
            </p>
          </div>
        </div>
      </div>

      {/* Analytics & Performance Block */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Custom SVG Chart Card */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs lg:col-span-2">
          <div className="flex justify-between items-center mb-4">
            <div>
              <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wider">
                {getTranslation('performanceOverview', lang)}
              </h3>
              <p className="text-[11px] text-gray-500">
                {getTranslation('weeklyStats', lang)} (Volume d'opérations quotidiennes)
              </p>
            </div>
            <div className="flex gap-3 text-[10px] font-mono">
              <span className="flex items-center gap-1">
                <span className="w-2.5 h-2.5 rounded-full bg-[#D51C29]" />
                Volume Global
              </span>
            </div>
          </div>

          {/* SVG Canvas wrapper */}
          <div className="relative w-full overflow-hidden" style={{ minHeight: `${chartHeight}px` }}>
            <svg 
              viewBox={`0 0 ${chartWidth} ${chartHeight}`} 
              className="w-full h-full"
              style={{ display: 'block' }}
            >
              {/* Definitions for gorgeous gradients */}
              <defs>
                <linearGradient id="chartGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#D51C29" stopOpacity="0.4" />
                  <stop offset="100%" stopColor="#D51C29" stopOpacity="0.0" />
                </linearGradient>
              </defs>

              {/* Horizontal Grid lines */}
              {[0, 0.25, 0.5, 0.75, 1].map((ratio, i) => {
                const y = paddingY + ratio * (chartHeight - paddingY * 2);
                const gridVal = Math.round(maxVal - ratio * maxVal);
                return (
                  <g key={i} className="opacity-40">
                    <line 
                      x1={paddingX} 
                      y1={y} 
                      x2={chartWidth - paddingX} 
                      y2={y} 
                      stroke="#E2E8F0" 
                      strokeDasharray="4 4" 
                    />
                    <text 
                      x={paddingX - 10} 
                      y={y + 4} 
                      textAnchor="end" 
                      fontSize="9" 
                      fontFamily="monospace" 
                      fill="#94A3B8"
                    >
                      {gridVal}
                    </text>
                  </g>
                );
              })}

              {/* Shaded Area */}
              {areaPath && (
                <path d={areaPath} fill="url(#chartGradient)" />
              )}

              {/* Colored Plot Line */}
              {linePath && (
                <path 
                  d={linePath} 
                  fill="none" 
                  stroke="#D51C29" 
                  strokeWidth="3" 
                  strokeLinecap="round"
                />
              )}

              {/* Dots and interactive hover triggers */}
              {chartData.map((d, i) => {
                const cx = getX(i);
                const cy = getY(d.total);
                const isHovered = hoveredDay === d.idx;

                return (
                  <g key={i} className="group cursor-pointer">
                    {/* Tick Label */}
                    <text
                      x={cx}
                      y={chartHeight - 4}
                      textAnchor="middle"
                      fontSize="9"
                      fontFamily="monospace"
                      fill="#64748B"
                      fontWeight="bold"
                    >
                      {d.label}
                    </text>

                    {/* Outer hover ring */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 10 : 0}
                      fill="#D51C29"
                      fillOpacity="0.2"
                      className="transition-all duration-200"
                    />

                    {/* Solid Dot */}
                    <circle
                      cx={cx}
                      cy={cy}
                      r={isHovered ? 5 : 3.5}
                      fill={isHovered ? '#D51C29' : '#1E293B'}
                      stroke="white"
                      strokeWidth="1.5"
                      className="transition-all duration-200"
                      onMouseEnter={() => setHoveredDay(d.idx)}
                      onMouseLeave={() => setHoveredDay(null)}
                    />
                  </g>
                );
              })}
            </svg>

            {/* Floating Rich Tooltip based on React State hover */}
            {hoveredDay !== null && (
              <div 
                className="absolute bg-slate-900 text-white rounded-lg p-2 text-[10px] font-mono shadow-md z-10 pointer-events-none border border-slate-700"
                style={{
                  left: `${(getX(hoveredDay) / chartWidth) * 100}%`,
                  transform: 'translateX(-50%)',
                  top: `${(getY(chartData[hoveredDay].total) / chartHeight) * 100 - 45}%`
                }}
              >
                <div className="font-bold border-b border-slate-700 pb-0.5 mb-1 text-center">
                  {chartData[hoveredDay].date}
                </div>
                <div>KYC: <span className="text-red-400 font-bold">{chartData[hoveredDay].kyc}</span></div>
                <div>Swaps: <span className="text-blue-400 font-bold">{chartData[hoveredDay].swaps}</span></div>
                <div className="font-bold">Total: {chartData[hoveredDay].total}</div>
              </div>
            )}
          </div>
        </div>

        {/* Quick Nav Tools Drawer / Side widget */}
        <div className="bg-white rounded-2xl border border-slate-100 p-5 shadow-xs">
          <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wider mb-4">
            {getTranslation('quickActions', lang)}
          </h3>

          <div className="space-y-2.5">
            <button
              onClick={() => onNavigate('KYC')}
              className="w-full flex items-center justify-between p-3 border border-gray-100 hover:border-red-200 hover:bg-red-50/10 rounded-xl transition-all text-left cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-gray-800">
                <span className="w-1.5 h-1.5 rounded-full bg-red-600" />
                Dossiers KYC Clients
              </span>
              <ArrowUpRight size={14} className="text-gray-400" />
            </button>

            <button
              onClick={() => onNavigate('SIM_SWAP')}
              className="w-full flex items-center justify-between p-3 border border-gray-100 hover:border-red-200 hover:bg-red-50/10 rounded-xl transition-all text-left cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-gray-800">
                <span className="w-1.5 h-1.5 rounded-full bg-slate-900" />
                Remplacements SIM Swap
              </span>
              <ArrowUpRight size={14} className="text-gray-400" />
            </button>

            <button
              onClick={() => onNavigate('REPORTS')}
              className="w-full flex items-center justify-between p-3 border border-gray-100 hover:border-red-200 hover:bg-red-50/10 rounded-xl transition-all text-left cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-gray-800">
                <span className="w-1.5 h-1.5 rounded-full bg-blue-600" />
                Statistiques & Rapports
              </span>
              <ArrowUpRight size={14} className="text-gray-400" />
            </button>

            <button
              onClick={() => onNavigate('HISTORY')}
              className="w-full flex items-center justify-between p-3 border border-gray-100 hover:border-red-200 hover:bg-red-50/10 rounded-xl transition-all text-left cursor-pointer"
            >
              <span className="flex items-center gap-2.5 text-xs font-semibold text-gray-800">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-600" />
                Journal d'activité sécurisé
              </span>
              <ArrowUpRight size={14} className="text-gray-400" />
            </button>
          </div>

          <div className="mt-5 p-3.5 bg-[#D51C29]/5 border border-[#D51C29]/10 rounded-xl flex items-start gap-2.5 text-[11px] text-gray-600">
            <Compass size={16} className="text-red-600 shrink-0 mt-0.5" />
            <div>
              <strong className="text-red-700 block">Sûreté Airtel</strong>
              Toutes les opérations capturent des coordonnées GPS authentifiées pour lutter contre la fraude et les fraudes d'identité.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
