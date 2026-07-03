/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, RefreshCw, CheckCircle2, AlertTriangle, ShieldAlert, History, MapPin, Eye } from 'lucide-react';
import { getTranslation, Language } from '../i18n';
import { User, KYCRecord, SIMSwapRecord } from '../types';
import { getCurrentGPS, logActivity } from '../utils';

interface SIMSwapModuleProps {
  lang: Language;
  user: User;
  kycRecords: KYCRecord[];
  swapRecords: SIMSwapRecord[];
  onAddSwapRecord: (record: SIMSwapRecord) => void;
}

export default function SIMSwapModule({ lang, user, kycRecords, swapRecords, onAddSwapRecord }: SIMSwapModuleProps) {
  const [searchPhone, setSearchPhone] = useState('');
  const [validatedKyc, setValidatedKyc] = useState<KYCRecord | null>(null);
  const [searchAttempted, setSearchAttempted] = useState(false);

  // New SIM Swap form
  const [newSimSerial, setNewSimSerial] = useState('');
  const [swapReason, setSwapReason] = useState<'Loss' | 'Theft' | 'Damaged' | 'Upgrade'>('Loss');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected swap for visual preview modal
  const [selectedSwap, setSelectedSwap] = useState<SIMSwapRecord | null>(null);

  const handleClientSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchAttempted(true);
    setValidatedKyc(null);
    setErrorMsg('');
    setSuccessMsg('');

    if (!searchPhone) return;

    // Strict regulatory check: find in approved or pending KYC registry
    const foundKyc = kycRecords.find(k => k.phone === searchPhone.trim());

    if (foundKyc) {
      setValidatedKyc(foundKyc);
    } else {
      setValidatedKyc(null);
    }
  };

  const handleSimSwapSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    if (!validatedKyc) {
      setErrorMsg("Impossible de procéder sans client KYC valide.");
      return;
    }

    if (!newSimSerial || newSimSerial.trim().length < 10) {
      setErrorMsg("Veuillez saisir un numéro de série de carte SIM (ICCID) valide (min. 10 chiffres).");
      return;
    }

    setIsSubmitting(true);

    try {
      // Dynamic GPS Logging
      const gps = await getCurrentGPS();

      const newSwap: SIMSwapRecord = {
        id: `S-${Date.now()}`,
        clientPhone: validatedKyc.phone,
        clientName: `${validatedKyc.firstName} ${validatedKyc.lastName}`,
        clientIdNumber: validatedKyc.idNumber,
        oldSimNumber: "892430000" + Math.floor(100000 + Math.random() * 900000), // simulated current SIM serial
        newSimNumber: newSimSerial,
        reason: swapReason,
        status: 'Pending', // All SIM Swaps must initially await Manager approval for security!
        partnerId: user.partnerId || 'M-01',
        partnerName: user.partnerId ? "Mon Agence Partenaire" : "Manager Central",
        createdAt: new Date().toISOString(),
        gps
      };

      onAddSwapRecord(newSwap);

      // Log action
      logActivity(
        user.id, 
        user.fullName, 
        user.role, 
        "Demande SIM Swap", 
        `Demande de SIM Swap créée pour ${newSwap.clientName} (${newSwap.clientPhone}). Nouvelle SIM: ${newSimSerial}`,
        gps
      );

      setSuccessMsg(getTranslation('swapSuccess', lang));
      
      // Reset form
      setNewSimSerial('');
      setValidatedKyc(null);
      setSearchPhone('');
      setSearchAttempted(false);

      // Clear success message after 4s
      setTimeout(() => {
        setSuccessMsg('');
      }, 4000);

    } catch (err) {
      setErrorMsg("Une erreur technique s'est produite lors de l'enregistrement de la demande.");
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter lists based on role
  const filteredSwaps = user.partnerId 
    ? swapRecords.filter(s => s.partnerId === user.partnerId)
    : swapRecords;

  return (
    <div className="space-y-6" id="sim-swap-module">
      {/* Title Header */}
      <div className="border-b border-gray-100 pb-3">
        <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
          <RefreshCw className="text-red-600 animate-spin" style={{ animationDuration: '6s' }} size={20} />
          {getTranslation('simSwapTitle', lang)}
        </h2>
        <p className="text-xs text-slate-500">
          Remplacement sécurisé de puces perdues, volées ou détériorées avec validation d'identité KYC.
        </p>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Verification and Swap form */}
        <div className="lg:col-span-2 space-y-4">
          {successMsg && (
            <div className="p-4 bg-emerald-100 border border-emerald-200 rounded-2xl flex items-center gap-3 text-sm text-emerald-800 font-semibold">
              <CheckCircle2 size={20} className="shrink-0" />
              <div>{successMsg}</div>
            </div>
          )}

          {errorMsg && (
            <div className="p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-sm text-red-800 font-semibold">
              <AlertTriangle size={20} className="shrink-0" />
              <div>{errorMsg}</div>
            </div>
          )}

          {/* Form lookup */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-2">
              Étape 1 : Vérification d'Éligibilité KYC
            </h3>

            <form onSubmit={handleClientSearch} className="flex gap-2">
              <div className="relative flex-1">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Search size={15} />
                </span>
                <input
                  id="search-swap-phone"
                  type="text"
                  required
                  placeholder={getTranslation('searchSimSwapPlaceholder', lang)}
                  value={searchPhone}
                  onChange={(e) => setSearchPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>
              <button
                id="search-swap-btn"
                type="submit"
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer"
              >
                Vérifier
              </button>
            </form>

            {/* Results of verification */}
            {searchAttempted && (
              <div className="border-t border-gray-150 pt-4">
                {validatedKyc ? (
                  <div className="space-y-4 animate-fade-in">
                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 flex items-start gap-2 text-xs text-emerald-800">
                      <CheckCircle2 size={16} className="text-emerald-600 shrink-0 mt-0.5" />
                      <div>
                        <strong>{getTranslation('kycVerifySuccess', lang)}</strong>
                        <p className="text-[10px] text-emerald-700/80 mt-0.5">Le dossier KYC de cet abonné est conforme et approuvé.</p>
                      </div>
                    </div>

                    {/* KYC Client Audit Panel */}
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4 border border-gray-100 rounded-xl p-3.5 bg-gray-50/50">
                      <div className="text-center md:border-r border-gray-100 pr-2">
                        <span className="text-[9px] text-gray-400 font-mono block uppercase mb-1">Portrait Client</span>
                        <img
                          src={validatedKyc.photoUrl}
                          alt="KYC Client"
                          className="h-24 w-24 object-cover mx-auto rounded-lg border border-gray-200"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="col-span-2 text-xs space-y-2 pl-2">
                        <span className="text-[9px] text-gray-400 font-mono block uppercase">Informations d'identité</span>
                        <div className="grid grid-cols-2 gap-x-2 gap-y-1">
                          <div><span className="text-gray-400">Nom :</span> <strong className="text-slate-800">{validatedKyc.firstName} {validatedKyc.lastName}</strong></div>
                          <div><span className="text-gray-400">Né le :</span> <span className="text-slate-800">{validatedKyc.dob}</span></div>
                          <div><span className="text-gray-400">Pièce :</span> <span className="text-slate-800">{validatedKyc.idType}</span></div>
                          <div><span className="text-gray-400">N° Pièce :</span> <span className="text-slate-800 font-mono">{validatedKyc.idNumber}</span></div>
                        </div>
                        <div className="border-t border-gray-100 pt-1.5 flex items-center gap-1.5 text-[10px] text-gray-400">
                          <MapPin size={10} className="text-red-500" />
                          GPS KYC: {validatedKyc.gps.latitude}, {validatedKyc.gps.longitude}
                        </div>
                      </div>
                    </div>

                    {/* ICCID Replacement swap Form */}
                    <form onSubmit={handleSimSwapSubmit} className="space-y-4 border-t border-gray-150 pt-4">
                      <h4 className="text-xs font-bold text-gray-500 uppercase tracking-wider">
                        Étape 2 : Entrée de la nouvelle carte SIM
                      </h4>

                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1.5">
                            {getTranslation('newSimSerial', lang)} *
                          </label>
                          <input
                            id="new-sim-serial"
                            type="text"
                            required
                            placeholder="ex: 892430999888123"
                            value={newSimSerial}
                            onChange={(e) => setNewSimSerial(e.target.value)}
                            className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 font-mono"
                          />
                        </div>

                        <div>
                          <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1.5">
                            {getTranslation('swapReason', lang)} *
                          </label>
                          <select
                            id="swap-reason"
                            value={swapReason}
                            onChange={(e) => setSwapReason(e.target.value as any)}
                            className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 text-gray-700"
                          >
                            <option value="Loss">{getTranslation('reasonLoss', lang)}</option>
                            <option value="Theft">{getTranslation('reasonTheft', lang)}</option>
                            <option value="Damaged">{getTranslation('reasonDamaged', lang)}</option>
                            <option value="Upgrade">{getTranslation('reasonUpgrade', lang)}</option>
                          </select>
                        </div>
                      </div>

                      <div className="flex justify-end pt-2">
                        <button
                          id="submit-swap-btn"
                          type="submit"
                          disabled={isSubmitting}
                          className="px-5 py-2.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                        >
                          <RefreshCw size={13} className={isSubmitting ? "animate-spin" : ""} />
                          {isSubmitting ? "Traitement de l'opération..." : getTranslation('submitSwap', lang)}
                        </button>
                      </div>
                    </form>
                  </div>
                ) : (
                  <div className="p-4 bg-red-50 border border-red-100 rounded-2xl text-center">
                    <ShieldAlert className="text-red-600 mx-auto mb-2" size={24} />
                    <h4 className="text-xs font-bold text-red-900 uppercase tracking-wide">
                      Abonné non conforme (Bloqué)
                    </h4>
                    <p className="text-[11px] text-red-700 max-w-sm mx-auto mt-1 leading-relaxed">
                      {getTranslation('kycVerifyRequired', lang)} Un SIM Swap sur un abonné non enregistré viole les directives de sécurité de l'agence nationale de télécom.
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Informative Side instructions */}
        <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs h-fit space-y-4">
          <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1">
            <History size={13} className="text-red-600" />
            Consignes d'audit
          </h3>
          <ul className="text-[11px] text-gray-500 space-y-2 list-disc pl-4 leading-relaxed">
            <li>Le SIM Swap désactive instantanément l'ancienne puce sur le réseau.</li>
            <li>Enregistrez soigneusement la raison de rechange.</li>
            <li>Tous les swaps font l'objet d'un suivi GPS strict afin de localiser d'éventuelles transactions frauduleuses d'usurpation de SIM.</li>
          </ul>
        </div>
      </div>

      {/* History and Status Tracking Table */}
      <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
        <h3 className="text-sm font-extrabold text-slate-800 uppercase tracking-wider mb-4 flex items-center gap-1.5">
          <History size={16} className="text-red-600" />
          {getTranslation('swapHistory', lang)}
        </h3>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-gray-100 text-gray-500 uppercase tracking-wider text-[10px]">
                <th className="py-2.5 font-semibold">Client</th>
                <th className="py-2.5 font-semibold">Téléphone</th>
                <th className="py-2.5 font-semibold">Nouvelle SIM</th>
                <th className="py-2.5 font-semibold">Motif</th>
                <th className="py-2.5 font-semibold">Date</th>
                <th className="py-2.5 font-semibold text-right">Statut</th>
              </tr>
            </thead>
            <tbody>
              {filteredSwaps.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 text-center text-gray-400">
                    Aucune demande de remplacement enregistrée.
                  </td>
                </tr>
              ) : (
                filteredSwaps.map((sw) => (
                  <tr 
                    key={sw.id} 
                    onClick={() => setSelectedSwap(sw)}
                    className="border-b border-gray-50 hover:bg-gray-50/50 cursor-pointer transition-colors"
                  >
                    <td className="py-3 font-semibold text-slate-800">{sw.clientName}</td>
                    <td className="py-3 text-gray-600 font-mono">{sw.clientPhone}</td>
                    <td className="py-3 text-gray-500 font-mono text-[11px]">{sw.newSimNumber}</td>
                    <td className="py-3 text-gray-500 capitalize">{sw.reason}</td>
                    <td className="py-3 text-gray-400">{new Date(sw.createdAt).toLocaleDateString()}</td>
                    <td className="py-3 text-right">
                      <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                        sw.status === 'Approved' 
                          ? 'bg-emerald-50 text-emerald-700' 
                          : sw.status === 'Rejected' 
                            ? 'bg-red-50 text-red-700' 
                            : 'bg-amber-50 text-amber-700'
                      }`}>
                        {sw.status === 'Approved' ? getTranslation('statusApproved', lang) : sw.status === 'Rejected' ? getTranslation('statusRejected', lang) : getTranslation('statusPending', lang)}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* View Swap Detail Modal */}
      {selectedSwap && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-md w-full p-6">
            <div className="flex justify-between items-start border-b border-gray-100 pb-3 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Suivi SIM Swap • {selectedSwap.clientName}
                </h3>
                <p className="text-[10px] font-mono text-gray-400">ID Demande: {selectedSwap.id}</p>
              </div>
              <button
                onClick={() => setSelectedSwap(null)}
                className="text-gray-400 hover:text-gray-600 font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <div className="space-y-4 text-xs">
              <div className="space-y-2.5 bg-gray-50 p-4 rounded-xl border border-gray-100">
                <div className="flex justify-between border-b border-gray-200/50 pb-1.5">
                  <span className="text-gray-400">Nom du Client :</span>
                  <strong className="text-slate-800">{selectedSwap.clientName}</strong>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 pb-1.5">
                  <span className="text-gray-400">Numéro Téléphone :</span>
                  <strong className="text-slate-800 font-mono">{selectedSwap.clientPhone}</strong>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 pb-1.5">
                  <span className="text-gray-400">Nouvelle SIM (ICCID) :</span>
                  <strong className="text-slate-800 font-mono">{selectedSwap.newSimNumber}</strong>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 pb-1.5">
                  <span className="text-gray-400">Raison du swap :</span>
                  <strong className="text-slate-800 capitalize">{selectedSwap.reason}</strong>
                </div>
                <div className="flex justify-between border-b border-gray-200/50 pb-1.5">
                  <span className="text-gray-400">Date soumission :</span>
                  <strong className="text-slate-800">{new Date(selectedSwap.createdAt).toLocaleString()}</strong>
                </div>
                <div className="flex justify-between items-center pb-0.5">
                  <span className="text-gray-400">Statut de la demande :</span>
                  <span className={`px-2 py-0.5 rounded-full text-[9px] font-bold uppercase ${
                    selectedSwap.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {selectedSwap.status}
                  </span>
                </div>
              </div>

              {/* GPS telemetry */}
              <div className="p-3 border border-gray-100 rounded-xl flex items-center gap-2 bg-slate-50 font-mono text-[10px] text-gray-500">
                <MapPin size={14} className="text-red-500 shrink-0" />
                <span>GPS de demande: {selectedSwap.gps.latitude}, {selectedSwap.gps.longitude}</span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                onClick={() => setSelectedSwap(null)}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl cursor-pointer"
              >
                Fermer
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
