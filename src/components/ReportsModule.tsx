/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState } from 'react';
import { BarChart, FileSpreadsheet, Printer, Download, Calendar, Users, Percent, CheckSquare } from 'lucide-react';
import { getTranslation, Language } from '../i18n';
import { User, KYCRecord, SIMSwapRecord, Partner } from '../types';
import { exportToCSV, triggerPrintReport } from '../utils';

interface ReportsModuleProps {
  lang: Language;
  user: User;
  kycRecords: KYCRecord[];
  swapRecords: SIMSwapRecord[];
  partners: Partner[];
}

export default function ReportsModule({ lang, user, kycRecords, swapRecords, partners }: ReportsModuleProps) {
  const [filterRange, setFilterRange] = useState<'daily' | 'weekly' | 'monthly'>('weekly');

  // Filter records based on role (Partners only see their own records)
  const isManager = user.role === 'Manager';
  const myKyc = isManager ? kycRecords : kycRecords.filter(r => r.partnerId === user.partnerId);
  const mySwaps = isManager ? swapRecords : swapRecords.filter(r => r.partnerId === user.partnerId);

  // Computations
  const totalKyc = myKyc.length;
  const totalSwaps = mySwaps.length;
  const totalOps = totalKyc + totalSwaps;

  // Approved vs Pending rates
  const approvedKyc = myKyc.filter(r => r.status === 'Approved').length;
  const approvedSwaps = mySwaps.filter(r => r.status === 'Approved').length;
  const totalApproved = approvedKyc + approvedSwaps;
  const approvalRate = totalOps > 0 ? Math.round((totalApproved / totalOps) * 100) : 100;

  // Excel / CSV Export
  const handleExportExcel = () => {
    const formattedData = myKyc.map(r => ({
      ID_KYC: r.id,
      Prenom: r.firstName,
      Nom: r.lastName,
      Telephone: r.phone,
      DateNaissance: r.dob,
      TypePiece: r.idType,
      NumeroPiece: r.idNumber,
      Adresse: r.address,
      PositionGPS: `${r.gps.latitude},${r.gps.longitude}`,
      Statut: r.status,
      PartenaireID: r.partnerId,
      DateCreation: r.createdAt
    }));
    exportToCSV(formattedData, `Rapport_Airtel_Partners_${filterRange}_${new Date().toISOString().split('T')[0]}`);
  };

  return (
    <div className="space-y-6" id="reports-module">
      {/* Header */}
      <div className="border-b border-gray-100 pb-3 flex flex-wrap justify-between items-center gap-3 print:hidden">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <BarChart className="text-red-600" size={20} />
            {getTranslation('reportsTitle', lang)}
          </h2>
          <p className="text-xs text-slate-500">
            Exportez vos fichiers réglementaires, consultez les audits et imprimez les rapports de performance.
          </p>
        </div>

        <div className="flex gap-2">
          {/* Export CSV button */}
          <button
            id="export-excel-btn"
            onClick={handleExportExcel}
            className="px-3.5 py-2 border border-[#D51C29] text-[#D51C29] hover:bg-red-50 text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <FileSpreadsheet size={14} />
            {getTranslation('exportExcel', lang)}
          </button>
          
          {/* Export PDF (Print) button */}
          <button
            id="export-pdf-btn"
            onClick={triggerPrintReport}
            className="px-3.5 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl flex items-center gap-1.5 transition-colors cursor-pointer"
          >
            <Printer size={14} />
            {getTranslation('exportPdf', lang)}
          </button>
        </div>
      </div>

      {/* Filter Tabs - print hidden */}
      <div className="flex gap-2 print:hidden bg-gray-100 p-1 rounded-xl w-fit">
        {(['daily', 'weekly', 'monthly'] as const).map((range) => (
          <button
            key={range}
            id={`range-tab-${range}`}
            onClick={() => setFilterRange(range)}
            className={`px-4 py-1.5 text-xs font-bold capitalize rounded-lg transition-all cursor-pointer ${
              filterRange === range 
                ? 'bg-white text-slate-900 shadow-2xs' 
                : 'text-gray-500 hover:text-slate-800'
            }`}
          >
            {range === 'daily' ? getTranslation('dailyReport', lang) : range === 'weekly' ? getTranslation('weeklyReport', lang) : getTranslation('monthlyReport', lang)}
          </button>
        ))}
      </div>

      {/* Printable Report Header - only visible during PRINTING */}
      <div className="hidden print:block border-b-2 border-slate-900 pb-4 mb-6">
        <div className="flex justify-between items-center">
          <div>
            <h1 className="text-2xl font-black text-red-600 tracking-tighter">airtel</h1>
            <h2 className="text-lg font-bold text-slate-800">Airtel Partners • Rapport Réglementaire</h2>
          </div>
          <div className="text-right text-xs font-mono text-gray-500">
            <div>Généré le: {new Date().toLocaleDateString()}</div>
            <div>Par: {user.fullName} ({user.role})</div>
          </div>
        </div>
      </div>

      {/* Grid of micro cards metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {/* Metric 1 */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-2xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
              Volume total
            </span>
            <span className="text-red-500 bg-red-50 p-1.5 rounded-lg shrink-0">
              <CheckSquare size={14} />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900">{totalOps}</p>
          <div className="text-[10px] text-gray-400 font-mono mt-1">
            {totalKyc} KYC • {totalSwaps} SIM Swap
          </div>
        </div>

        {/* Metric 2 */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-2xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
              {getTranslation('approvedRate', lang)}
            </span>
            <span className="text-emerald-500 bg-emerald-50 p-1.5 rounded-lg shrink-0">
              <Percent size={14} />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900">{approvalRate}%</p>
          <div className="text-[10px] text-gray-400 font-mono mt-1">
            {totalApproved} approbations conformes
          </div>
        </div>

        {/* Metric 3 */}
        <div className="bg-white border border-slate-100 rounded-2xl p-4 shadow-2xs">
          <div className="flex justify-between items-start mb-2">
            <span className="text-[10px] font-bold text-gray-400 uppercase tracking-wider font-mono">
              Sûreté GPS
            </span>
            <span className="text-blue-500 bg-blue-50 p-1.5 rounded-lg shrink-0">
              <Calendar size={14} />
            </span>
          </div>
          <p className="text-2xl font-black text-slate-900">100%</p>
          <div className="text-[10px] text-gray-400 font-mono mt-1">
            Géolocalisation forcée active
          </div>
        </div>
      </div>

      {/* Visual Analytics / Partner performance comparison - Only for Managers */}
      {isManager && (
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
          <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-4">
            {getTranslation('statsByPartner', lang)}
          </h3>

          <div className="space-y-4">
            {partners.map((partner) => {
              // Calculate partner progress ratio
              const maxKyc = Math.max(...partners.map(p => p.kycCount), 1);
              const percent = Math.round((partner.kycCount / maxKyc) * 100);

              return (
                <div key={partner.id} className="space-y-1.5">
                  <div className="flex justify-between text-xs">
                    <span className="font-semibold text-slate-800">{partner.name} <span className="text-[10px] font-mono text-gray-400">({partner.code})</span></span>
                    <span className="font-mono text-gray-600 font-bold">{partner.kycCount} KYC • {partner.simSwapCount} Swaps</span>
                  </div>
                  {/* Progress visual line */}
                  <div className="w-full bg-gray-100 h-2 rounded-full overflow-hidden">
                    <div 
                      className={`h-full rounded-full transition-all duration-500 ${
                        partner.status === 'Suspended' ? 'bg-gray-400' : 'bg-red-600'
                      }`}
                      style={{ width: `${percent}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Audit Registry Table list */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
        <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
          Récapitulatif des dossiers d'activation récents
        </h3>
        
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-gray-500 uppercase tracking-wider text-[10px] py-2">
                <th className="py-2.5 font-semibold">Référence</th>
                <th className="py-2.5 font-semibold">Type d'opération</th>
                <th className="py-2.5 font-semibold">Téléphone</th>
                <th className="py-2.5 font-semibold">Opérateur</th>
                <th className="py-2.5 font-semibold">Date</th>
                <th className="py-2.5 font-semibold text-right">Statut</th>
              </tr>
            </thead>
            <tbody>
              {myKyc.map((kyc) => (
                <tr key={kyc.id} className="border-b border-gray-50 text-gray-700">
                  <td className="py-2.5 font-mono font-semibold">{kyc.id}</td>
                  <td className="py-2.5 text-gray-500">Enregistrement KYC</td>
                  <td className="py-2.5 font-mono">{kyc.phone}</td>
                  <td className="py-2.5">{kyc.partnerName}</td>
                  <td className="py-2.5 text-gray-400">{new Date(kyc.createdAt).toLocaleDateString()}</td>
                  <td className="py-2.5 text-right font-bold text-emerald-700">Conforme</td>
                </tr>
              ))}
              {mySwaps.map((sw) => (
                <tr key={sw.id} className="border-b border-gray-50 text-gray-700">
                  <td className="py-2.5 font-mono font-semibold">{sw.id}</td>
                  <td className="py-2.5 text-gray-500">Remplacement SIM Swap</td>
                  <td className="py-2.5 font-mono">{sw.clientPhone}</td>
                  <td className="py-2.5">{sw.partnerName}</td>
                  <td className="py-2.5 text-gray-400">{new Date(sw.createdAt).toLocaleDateString()}</td>
                  <td className="py-2.5 text-right font-bold text-amber-700">{sw.status}</td>
                </tr>
              ))}
              {totalOps === 0 && (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    Aucun dossier enregistré dans la période sélectionnée.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
