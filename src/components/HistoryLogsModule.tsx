/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { Search, History, Shield, MapPin, Filter, AlertCircle } from 'lucide-react';
import { getTranslation, Language } from '../i18n';
import { User, ActivityLog } from '../types';

interface HistoryLogsModuleProps {
  lang: Language;
  user: User;
  logs: ActivityLog[];
}

export default function HistoryLogsModule({ lang, user, logs }: HistoryLogsModuleProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [filterAction, setFilterAction] = useState('All');

  // Find unique action types for filter options
  const actionTypes = ['All', ...new Set(logs.map(log => log.action))];

  // Filtering logic
  const filteredLogs = logs.filter(log => {
    const matchesSearch = 
      log.userName.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.details.toLowerCase().includes(searchTerm.toLowerCase()) ||
      log.action.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesAction = filterAction === 'All' || log.action === filterAction;

    return matchesSearch && matchesAction;
  });

  return (
    <div className="space-y-6" id="history-logs-module">
      {/* Header */}
      <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <History className="text-red-600 animate-spin" style={{ animationDuration: '12s' }} size={20} />
            {getTranslation('activityLogs', lang)}
          </h2>
          <p className="text-xs text-slate-500">
            Journal d'activité sécurisé (Audit Trail) cryptographique pour le suivi des connexions, modifications et validations.
          </p>
        </div>

        <span className="text-[10px] font-bold text-red-600 bg-red-50 border border-red-200 px-3 py-1 rounded-full flex items-center gap-1 font-mono uppercase tracking-wider">
          <Shield size={12} />
          Conformité RGPD / ARPTc
        </span>
      </div>

      {/* Filter and search bar */}
      <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-2xs flex flex-wrap gap-3 items-center justify-between">
        <div className="flex gap-2 items-center flex-1 max-w-md">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
              <Search size={14} />
            </span>
            <input
              id="search-logs-input"
              type="text"
              placeholder="Rechercher par opérateur, détails, action..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-9 pr-3 py-1.5 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
            />
          </div>
        </div>

        <div className="flex gap-2 items-center">
          <span className="text-xs text-gray-400 flex items-center gap-1 font-mono">
            <Filter size={12} />
            Filtrer:
          </span>
          <select
            id="logs-filter-select"
            value={filterAction}
            onChange={(e) => setFilterAction(e.target.value)}
            className="p-1.5 text-xs border border-gray-200 rounded-lg text-gray-600 focus:outline-none focus:ring-1 focus:ring-red-500 cursor-pointer"
          >
            {actionTypes.map(act => (
              <option key={act} value={act}>{act}</option>
            ))}
          </select>
        </div>
      </div>

      {/* Log list */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
        <h3 className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-4 font-mono">
          {getTranslation('allLogs', lang)}
        </h3>

        <div className="space-y-3.5">
          {filteredLogs.length === 0 ? (
            <div className="p-8 text-center text-gray-400">
              <AlertCircle size={24} className="mx-auto mb-1.5 text-gray-300" />
              <p className="text-xs">Aucun événement ne correspond à vos filtres</p>
            </div>
          ) : (
            filteredLogs.map((log) => (
              <div 
                key={log.id} 
                className="p-3 bg-gray-50/50 hover:bg-slate-50 border border-gray-100 rounded-xl transition-colors flex flex-col md:flex-row md:items-center justify-between gap-3 text-xs"
              >
                {/* Main detail */}
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="px-2 py-0.5 bg-slate-900 text-white font-mono text-[9px] rounded-md uppercase font-bold tracking-wider">
                      {log.action}
                    </span>
                    <strong className="text-slate-800 font-semibold">{log.userName}</strong>
                    <span className="text-[10px] text-gray-400 font-mono">({log.userRole})</span>
                  </div>
                  <p className="text-gray-600 leading-relaxed font-medium">
                    {log.details}
                  </p>
                </div>

                {/* Date and GPS */}
                <div className="flex md:flex-col items-start md:items-end justify-between md:justify-center gap-1 shrink-0 font-mono text-[10px] text-gray-400 text-right">
                  <span>{new Date(log.createdAt).toLocaleString()}</span>
                  
                  {log.gps && (
                    <span className="text-red-500/80 bg-red-50 px-1.5 py-0.5 rounded-md flex items-center gap-0.5 text-[9px] font-bold">
                      <MapPin size={10} className="text-red-500 animate-pulse" />
                      {log.gps.latitude}, {log.gps.longitude}
                    </span>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
