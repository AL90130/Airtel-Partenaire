/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Search, UserPlus, FileCheck, CheckCircle2, AlertCircle, MapPin, History, User } from 'lucide-react';
import { getTranslation, Language } from '../i18n';
import { User as AppUser, UserRole, KYCRecord } from '../types';
import CameraModule from './CameraModule';
import SignaturePad from './SignaturePad';
import { getCurrentGPS, logActivity } from '../utils';

interface KYCModuleProps {
  lang: Language;
  user: AppUser;
  records: KYCRecord[];
  onAddRecord: (record: KYCRecord) => void;
  autoApproval: boolean;
}

export default function KYCModule({ lang, user, records, onAddRecord, autoApproval }: KYCModuleProps) {
  // Search state
  const [searchPhone, setSearchPhone] = useState('');
  const [searchResult, setSearchResult] = useState<KYCRecord | null | 'not_found'>(null);

  // Creation form state
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [phone, setPhone] = useState('');
  const [dob, setDob] = useState('');
  const [idType, setIdType] = useState<'CNI' | 'Passeport' | 'Permis' | 'Carte d\'identité'>('CNI');
  const [idNumber, setIdNumber] = useState('');
  const [address, setAddress] = useState('');
  
  // Media capture state
  const [photoUrl, setPhotoUrl] = useState('');
  const [idFrontUrl, setIdFrontUrl] = useState('');
  const [idBackUrl, setIdBackUrl] = useState('');
  const [signatureUrl, setSignatureUrl] = useState('');

  // Status state
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  // Selected dossier for preview modal
  const [viewDossier, setViewDossier] = useState<KYCRecord | null>(null);

  // Search function
  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setSearchResult(null);
    if (!searchPhone) return;

    const found = records.find(r => r.phone === searchPhone.trim());
    if (found) {
      setSearchResult(found);
    } else {
      setSearchResult('not_found');
    }
  };

  // Submission handler
  const handleSubmitKyc = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setSuccessMsg('');

    // Validations
    if (!firstName || !lastName || !phone || !dob || !idNumber || !address) {
      setErrorMsg("Veuillez remplir tous les champs obligatoires du formulaire.");
      return;
    }

    if (!photoUrl) {
      setErrorMsg("La photo du client est requise.");
      return;
    }

    if (!idFrontUrl) {
      setErrorMsg("Le scan Recto de la pièce d'identité est requis.");
      return;
    }

    if (!signatureUrl) {
      setErrorMsg("La signature électronique du client est obligatoire.");
      return;
    }

    setIsSubmitting(true);

    try {
      // Fetch dynamic GPS Coordinates
      const gps = await getCurrentGPS();

      const newKyc: KYCRecord = {
        id: `K-${Date.now()}`,
        firstName,
        lastName,
        phone,
        dob,
        idType,
        idNumber,
        address,
        photoUrl,
        idFrontUrl,
        idBackUrl,
        signatureUrl,
        gps,
        partnerId: user.partnerId || 'M-01',
        partnerName: user.partnerId ? "Mon Agence Partenaire" : "Manager Central",
        createdAt: new Date().toISOString(),
        status: autoApproval ? 'Approved' : 'Pending',
        validatedBy: autoApproval ? user.fullName : undefined,
        validatedAt: autoApproval ? new Date().toISOString() : undefined
      };

      onAddRecord(newKyc);
      
      // Log action
      logActivity(
        user.id, 
        user.fullName, 
        user.role, 
        "Enregistrement KYC", 
        `Nouveau KYC créé pour ${firstName} ${lastName} (${phone}) - Statut: ${newKyc.status}`,
        gps
      );

      setSuccessMsg(getTranslation('kycSuccess', lang));
      
      // Reset form
      resetForm();
      
      // Clear message after 4s
      setTimeout(() => {
        setSuccessMsg('');
      }, 5000);

    } catch (err) {
      setErrorMsg("Une erreur est survenue lors de l'obtention de la position GPS.");
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setFirstName('');
    setLastName('');
    setPhone('');
    setDob('');
    setIdType('CNI');
    setIdNumber('');
    setAddress('');
    setPhotoUrl('');
    setIdFrontUrl('');
    setIdBackUrl('');
    setSignatureUrl('');
    setShowCreateForm(false);
  };

  // Only show partner records to partners, show all to managers
  const filteredHistory = user.role === UserRole.MANAGER 
    ? records 
    : records.filter(r => r.partnerId === user.partnerId);

  return (
    <div className="space-y-6" id="kyc-module-container">
      {/* Title */}
      <div className="flex justify-between items-center border-b border-gray-100 pb-3">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <UserPlus className="text-red-600" size={20} />
            {getTranslation('kycTitle', lang)}
          </h2>
          <p className="text-xs text-slate-500">
            Recherchez des clients ou enregistrez de nouveaux abonnés Airtel avec conformité légale complète.
          </p>
        </div>
      </div>

      {/* Lookup Client Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-1 space-y-4">
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
            <h3 className="text-xs font-bold text-gray-500 uppercase tracking-wider mb-3">
              Rechercher Client Réglementaire
            </h3>
            
            <form onSubmit={handleSearch} className="space-y-3">
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Search size={16} />
                </span>
                <input
                  id="search-kyc-phone"
                  type="text"
                  required
                  placeholder={getTranslation('searchClientPlaceholder', lang)}
                  value={searchPhone}
                  onChange={(e) => setSearchPhone(e.target.value)}
                  className="w-full pl-9 pr-3 py-2 text-xs border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500"
                />
              </div>

              <button
                id="search-kyc-btn"
                type="submit"
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
              >
                <Search size={14} />
                {getTranslation('searchBtn', lang)}
              </button>
            </form>

            {/* Search Results Display */}
            {searchResult && (
              <div className="mt-4 pt-4 border-t border-gray-100">
                {searchResult === 'not_found' ? (
                  <div className="p-3.5 bg-amber-50 rounded-xl border border-amber-100 text-center">
                    <AlertCircle className="text-amber-600 mx-auto mb-1.5" size={18} />
                    <p className="text-xs text-amber-800 font-medium">
                      {getTranslation('clientNotFound', lang)}
                    </p>
                    <button
                      id="trigger-create-kyc-btn"
                      onClick={() => {
                        setPhone(searchPhone);
                        setShowCreateForm(true);
                        setSearchResult(null);
                      }}
                      className="mt-2.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      + Créer un dossier
                    </button>
                  </div>
                ) : (
                  <div className="p-3.5 bg-emerald-50 rounded-xl border border-emerald-100">
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 className="text-emerald-600" size={16} />
                      <span className="text-xs font-bold text-emerald-800">
                        {getTranslation('clientFound', lang)}
                      </span>
                    </div>
                    <div className="text-xs text-gray-700 space-y-1">
                      <div><strong>Client:</strong> {searchResult.firstName} {searchResult.lastName}</div>
                      <div><strong>MSISDN:</strong> {searchResult.phone}</div>
                      <div><strong>N° Pièce:</strong> {searchResult.idNumber}</div>
                      <div><strong>Statut KYC:</strong> <span className="font-bold text-emerald-700">{searchResult.status}</span></div>
                    </div>
                    <button
                      id="view-search-details-btn"
                      onClick={() => setViewDossier(searchResult)}
                      className="mt-3 w-full py-1 border border-emerald-200 text-emerald-800 hover:bg-emerald-100/40 text-[10px] font-bold rounded-lg transition-colors cursor-pointer"
                    >
                      Consulter le dossier complet
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Quick instructions panel */}
          <div className="bg-red-50/40 border border-red-100 rounded-2xl p-4 text-xs text-gray-600">
            <h4 className="font-bold text-[#D51C29] mb-1">Règles réglementaires</h4>
            <p className="leading-relaxed">
              Conformément aux directives de l'autorité de régulation, l'activation de carte SIM nécessite la capture d'un scan de pièce d'identité valide, d'une photo claire du visage du client et de sa signature.
            </p>
          </div>
        </div>

        {/* Create/Record Form Section */}
        <div className="lg:col-span-2">
          {successMsg && (
            <div className="mb-4 p-4 bg-emerald-100 border border-emerald-200 rounded-2xl flex items-center gap-3 text-sm text-emerald-800 font-medium">
              <CheckCircle2 size={20} className="shrink-0" />
              <div>{successMsg}</div>
            </div>
          )}

          {errorMsg && (
            <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-2xl flex items-center gap-3 text-sm text-red-800 font-medium">
              <AlertCircle size={20} className="shrink-0" />
              <div>{errorMsg}</div>
            </div>
          )}

          {showCreateForm ? (
            <form onSubmit={handleSubmitKyc} className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs space-y-5">
              <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                <h3 className="text-sm font-extrabold text-gray-800 uppercase tracking-wider">
                  {getTranslation('createNewKyc', lang)}
                </h3>
                <button
                  type="button"
                  onClick={() => setShowCreateForm(false)}
                  className="text-xs text-gray-400 hover:text-gray-600 cursor-pointer"
                >
                  Annuler
                </button>
              </div>

              {/* Personal Information */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">{getTranslation('firstName', lang)} *</label>
                  <input
                    id="kyc-first-name"
                    type="text"
                    required
                    value={firstName}
                    onChange={(e) => setFirstName(e.target.value)}
                    placeholder="ex: Marie"
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">{getTranslation('lastName', lang)} *</label>
                  <input
                    id="kyc-last-name"
                    type="text"
                    required
                    value={lastName}
                    onChange={(e) => setLastName(e.target.value)}
                    placeholder="ex: Mwamba"
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">{getTranslation('phoneNumber', lang)} *</label>
                  <input
                    id="kyc-phone"
                    type="text"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="ex: 0812345678"
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">{getTranslation('dob', lang)} *</label>
                  <input
                    id="kyc-dob"
                    type="date"
                    required
                    value={dob}
                    onChange={(e) => setDob(e.target.value)}
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 text-gray-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">{getTranslation('idType', lang)} *</label>
                  <select
                    id="kyc-id-type"
                    value={idType}
                    onChange={(e) => setIdType(e.target.value as any)}
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 text-gray-700"
                  >
                    <option value="CNI">Carte d'Identité Nationale (CNI)</option>
                    <option value="Passeport">Passeport International</option>
                    <option value="Permis">Permis de Conduire</option>
                    <option value="Carte d'identité">Carte d'Électeur</option>
                  </select>
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">{getTranslation('idNumber', lang)} *</label>
                  <input
                    id="kyc-id-number"
                    type="text"
                    required
                    value={idNumber}
                    onChange={(e) => setIdNumber(e.target.value)}
                    placeholder="ex: 8839210-B"
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-gray-600 uppercase mb-1">{getTranslation('address', lang)} *</label>
                <input
                  id="kyc-address"
                  type="text"
                  required
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="ex: 12 Avenue des Aviateurs, Gombe, Kinshasa"
                  className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                />
              </div>

              {/* Customer Photo and Scan ID capture blocks */}
              <div className="border-t border-gray-100 pt-4">
                <h4 className="text-xs font-bold text-gray-800 uppercase tracking-wider mb-3">
                  Capture Média Réglementaire
                </h4>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <CameraModule 
                    lang={lang} 
                    type="portrait" 
                    onCapture={setPhotoUrl} 
                    savedImage={photoUrl}
                  />
                  <CameraModule 
                    lang={lang} 
                    type="id_front" 
                    onCapture={setIdFrontUrl} 
                    savedImage={idFrontUrl}
                  />
                </div>
              </div>

              {/* Signature Capture Area */}
              <div className="border-t border-gray-100 pt-4">
                <SignaturePad 
                  lang={lang} 
                  onSave={setSignatureUrl} 
                  savedSignature={signatureUrl}
                />
              </div>

              {/* Submit Buttons */}
              <div className="flex justify-end gap-3 border-t border-gray-100 pt-4">
                <button
                  id="cancel-kyc-btn"
                  type="button"
                  onClick={resetForm}
                  className="px-4 py-2 border border-gray-200 text-gray-600 hover:bg-gray-50 text-xs rounded-xl cursor-pointer"
                >
                  Effacer tout
                </button>
                <button
                  id="submit-kyc-btn"
                  type="submit"
                  disabled={isSubmitting}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-50"
                >
                  <MapPin size={13} />
                  {isSubmitting ? getTranslation('submittingKyc', lang) : "Valider & Enregistrer (+ GPS)"}
                </button>
              </div>
            </form>
          ) : (
            // KYC Histories Table
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs">
              <div className="flex justify-between items-center mb-4">
                <h3 className="text-sm font-extrabold text-slate-800 flex items-center gap-1.5 uppercase tracking-wider">
                  <History size={16} className="text-red-600" />
                  {getTranslation('kycHistory', lang)}
                </h3>
                <button
                  id="show-create-kyc-form"
                  onClick={() => setShowCreateForm(true)}
                  className="px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-xl transition-all cursor-pointer flex items-center gap-1"
                >
                  + Enregistrer KYC
                </button>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="border-b border-gray-100 text-gray-500 uppercase tracking-wider text-[10px]">
                      <th className="py-2.5 font-semibold">Client</th>
                      <th className="py-2.5 font-semibold">MSISDN</th>
                      <th className="py-2.5 font-semibold">Date</th>
                      <th className="py-2.5 font-semibold">ID</th>
                      <th className="py-2.5 font-semibold">GPS</th>
                      <th className="py-2.5 font-semibold text-right">Statut</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredHistory.length === 0 ? (
                      <tr>
                        <td colSpan={6} className="py-8 text-center text-gray-400">
                          {getTranslation('noOpsToday', lang)}
                        </td>
                      </tr>
                    ) : (
                      filteredHistory.map((rec) => (
                        <tr 
                          key={rec.id} 
                          className="border-b border-gray-50 hover:bg-gray-50/50 cursor-pointer transition-colors"
                          onClick={() => setViewDossier(rec)}
                        >
                          <td className="py-3 font-semibold text-slate-800">
                            {rec.firstName} {rec.lastName}
                          </td>
                          <td className="py-3 text-gray-600 font-mono">
                            {rec.phone}
                          </td>
                          <td className="py-3 text-gray-500">
                            {new Date(rec.createdAt).toLocaleDateString()}
                          </td>
                          <td className="py-3 text-gray-500">
                            {rec.idType} : {rec.idNumber}
                          </td>
                          <td className="py-3 text-gray-400 font-mono text-[10px]">
                            {rec.gps.latitude}, {rec.gps.longitude}
                          </td>
                          <td className="py-3 text-right">
                            <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                              rec.status === 'Approved' 
                                ? 'bg-emerald-50 text-emerald-700' 
                                : rec.status === 'Rejected' 
                                  ? 'bg-red-50 text-red-700' 
                                  : 'bg-amber-50 text-amber-700'
                            }`}>
                              {rec.status}
                            </span>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* View Dossier Rich Detail Modal */}
      {viewDossier && (
        <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-100 max-w-2xl w-full max-h-[85vh] overflow-y-auto p-6">
            <div className="flex justify-between items-start border-b border-gray-100 pb-3 mb-4">
              <div>
                <h3 className="text-base font-extrabold text-slate-900">
                  Dossier KYC • {viewDossier.firstName} {viewDossier.lastName}
                </h3>
                <p className="text-[11px] font-mono text-gray-400">ID: {viewDossier.id}</p>
              </div>
              <button
                id="close-kyc-modal"
                onClick={() => setViewDossier(null)}
                className="text-gray-400 hover:text-gray-600 text-lg font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {/* Modal details layout */}
            <div className="space-y-4 text-xs text-slate-700">
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 bg-gray-50 p-3.5 rounded-xl border border-gray-100">
                <div>
                  <span className="text-[10px] text-gray-400 font-mono block uppercase">Numéro Airtel</span>
                  <strong className="text-slate-800 font-mono text-xs">{viewDossier.phone}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-mono block uppercase">Né(e) le</span>
                  <strong className="text-slate-800 text-xs">{viewDossier.dob}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-mono block uppercase">Type de Pièce</span>
                  <strong className="text-slate-800 text-xs">{viewDossier.idType} ({viewDossier.idNumber})</strong>
                </div>
                <div className="col-span-2">
                  <span className="text-[10px] text-gray-400 font-mono block uppercase">Adresse légale</span>
                  <strong className="text-slate-800 text-xs">{viewDossier.address}</strong>
                </div>
                <div>
                  <span className="text-[10px] text-gray-400 font-mono block uppercase">Statut d'approbation</span>
                  <span className={`inline-block px-2.5 py-0.5 rounded-full text-[9px] font-bold uppercase mt-0.5 ${
                    viewDossier.status === 'Approved' ? 'bg-emerald-50 text-emerald-700' : 'bg-amber-50 text-amber-700'
                  }`}>
                    {viewDossier.status}
                  </span>
                </div>
              </div>

              {/* Captured Visual Materials */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2">
                {/* Photo & Signature */}
                <div className="space-y-3">
                  <div className="border border-gray-150 rounded-xl p-2.5 text-center bg-gray-50">
                    <span className="text-[10px] font-semibold text-gray-500 block mb-1.5 uppercase">Photo du Client</span>
                    <img
                      src={viewDossier.photoUrl}
                      alt="Customer Portrait"
                      className="h-32 object-contain mx-auto rounded-lg shadow-2xs bg-white border border-gray-200"
                      referrerPolicy="no-referrer"
                    />
                  </div>

                  <div className="border border-gray-150 rounded-xl p-2.5 text-center bg-gray-50">
                    <span className="text-[10px] font-semibold text-gray-500 block mb-1.5 uppercase">Signature Validée</span>
                    <img
                      src={viewDossier.signatureUrl}
                      alt="Customer Signature"
                      className="h-16 object-contain mx-auto bg-white border border-gray-200 rounded-lg p-1.5"
                    />
                  </div>
                </div>

                {/* ID Card Front */}
                <div className="border border-gray-150 rounded-xl p-2.5 text-center bg-slate-50 flex flex-col justify-center">
                  <span className="text-[10px] font-semibold text-gray-500 block mb-1.5 uppercase">Pièce d'Identité</span>
                  <div className="relative aspect-video max-w-[240px] mx-auto bg-white border border-gray-200 rounded-lg overflow-hidden shadow-2xs flex items-center justify-center p-2">
                    {viewDossier.idFrontUrl.startsWith('data:image/svg+xml') ? (
                      <div className="w-full h-full flex items-center justify-center" dangerouslySetInnerHTML={{ __html: viewDossier.idFrontUrl.split(',')[1] }} />
                    ) : (
                      <img
                        src={viewDossier.idFrontUrl}
                        alt="ID Scan"
                        className="w-full h-full object-contain"
                        referrerPolicy="no-referrer"
                      />
                    )}
                  </div>
                </div>
              </div>

              {/* Geographic telemetry */}
              <div className="pt-3 border-t border-gray-100 flex justify-between items-center text-[10px] text-gray-400 font-mono">
                <span className="flex items-center gap-1">
                  <MapPin size={12} className="text-red-500 animate-pulse" />
                  GPS: {viewDossier.gps.latitude}, {viewDossier.gps.longitude} (Marge: ±{viewDossier.gps.accuracy}m)
                </span>
                <span>
                  Date d'enregistrement: {new Date(viewDossier.createdAt).toLocaleString()}
                </span>
              </div>
            </div>

            <div className="mt-5 flex justify-end">
              <button
                id="modal-close-btn"
                onClick={() => setViewDossier(null)}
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
