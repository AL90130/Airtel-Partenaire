/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Settings, Globe, Shield, Lock, User, RefreshCw, PlusCircle, ToggleLeft, ToggleRight, UserX, UserCheck, CheckCircle2, AlertTriangle, Key, Mail, Copy, Check, ExternalLink, X } from 'lucide-react';
import { getTranslation, Language } from '../i18n';
import { User as AppUser, UserRole, Partner } from '../types';
import { logActivity } from '../utils';

interface SettingsModuleProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  user: AppUser;
  onUpdateUser: (updatedUser: AppUser) => void;
  partners: Partner[];
  onAddPartner: (partner: Partner) => void;
  onTogglePartnerStatus: (partnerId: string) => void;
  users: AppUser[];
  onAddUser: (newUser: AppUser) => void;
  forceOtp: boolean;
  onToggleForceOtp: () => void;
  autoApproval: boolean;
  onToggleAutoApproval: () => void;
}

export default function SettingsModule({
  lang,
  onLanguageChange,
  user,
  onUpdateUser,
  partners,
  onAddPartner,
  onTogglePartnerStatus,
  users,
  onAddUser,
  forceOtp,
  onToggleForceOtp,
  autoApproval,
  onToggleAutoApproval
}: SettingsModuleProps) {
  const isManager = user.role === UserRole.MANAGER;

  // Personal Profile state
  const [fullName, setFullName] = useState(user.fullName);
  const [phone, setPhone] = useState(user.phone);
  const [email, setEmail] = useState(user.email);
  
  // Password modification state
  const [oldPass, setOldPass] = useState('');
  const [newPass, setNewPass] = useState('');
  const [confirmPass, setConfirmPass] = useState('');
  
  // New Partner form state
  const [showAddPartner, setShowAddPartner] = useState(false);
  const [pName, setPName] = useState('');
  const [pCode, setPCode] = useState('');
  const [pManager, setPManager] = useState('');
  const [pEmail, setPEmail] = useState('');
  const [pRegion, setPRegion] = useState('Kinshasa');
  const [pPhone, setPPhone] = useState('');

  // Email simulation states
  interface EmailModalData {
    recipientName: string;
    recipientEmail: string;
    role: string;
    agencyName?: string;
    loginUrl: string;
  }
  const [sentEmailModal, setSentEmailModal] = useState<EmailModalData | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // New User form state
  const [showAddUser, setShowAddUser] = useState(false);
  const [uUsername, setUUsername] = useState('');
  const [uFullName, setUFullName] = useState('');
  const [uEmail, setUEmail] = useState('');
  const [uPhone, setUPhone] = useState('');
  const [uRole, setURole] = useState<UserRole>(UserRole.PARTNER);
  const [uPartnerId, setUPartnerId] = useState('');

  // Status banners
  const [profileSuccess, setProfileSuccess] = useState('');
  const [passSuccess, setPassSuccess] = useState('');
  const [passError, setPassError] = useState('');
  const [adminSuccess, setAdminSuccess] = useState('');

  // Handlers
  const handleProfileSave = (e: React.FormEvent) => {
    e.preventDefault();
    setProfileSuccess('');

    const updatedUser: AppUser = {
      ...user,
      fullName,
      phone,
      email
    };

    onUpdateUser(updatedUser);
    logActivity(user.id, user.fullName, user.role, "Profil Modifié", "Mise à jour des informations personnelles du profil.");
    setProfileSuccess(getTranslation('saveSettings', lang) + " !");
    setTimeout(() => setProfileSuccess(''), 4000);
  };

  const handlePasswordSave = (e: React.FormEvent) => {
    e.preventDefault();
    setPassError('');
    setPassSuccess('');

    if (newPass !== confirmPass) {
      setPassError(getTranslation('passwordMismatch', lang));
      return;
    }

    if (!oldPass || !newPass) {
      setPassError("Veuillez remplir tous les champs mot de passe.");
      return;
    }

    logActivity(user.id, user.fullName, user.role, "Mot de Passe Changé", "Modification sécurisée du mot de passe de session.");
    setPassSuccess(getTranslation('passwordChanged', lang));
    setOldPass('');
    setNewPass('');
    setConfirmPass('');
    setTimeout(() => setPassSuccess(''), 4000);
  };

  const handleRegisterPartner = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminSuccess('');

    if (!pName || !pCode || !pManager || !pPhone) {
      return;
    }

    const newPartner: Partner = {
      id: `P-${Math.floor(100 + Math.random() * 900)}`,
      name: pName,
      code: pCode,
      managerName: pManager,
      region: pRegion,
      phone: pPhone,
      kycCount: 0,
      simSwapCount: 0,
      status: 'Active'
    };

    onAddPartner(newPartner);
    logActivity(user.id, user.fullName, user.role, "Ajout Partenaire", `Enregistrement d'une nouvelle agence : ${pName} (${pCode})`);
    
    // Simulate invitation email to Partner Manager
    const targetEmail = pEmail || `${pManager.toLowerCase().replace(/\s+/g, '')}@airtel-partner.com`;
    setSentEmailModal({
      recipientName: pManager,
      recipientEmail: targetEmail,
      role: 'Gérant Partenaire',
      agencyName: pName,
      loginUrl: window.location.origin
    });

    setAdminSuccess(`Partenaire ${pName} enregistré avec succès ! Un e-mail d'invitation a été envoyé.`);
    setPName('');
    setPCode('');
    setPManager('');
    setPPhone('');
    setPEmail('');
    setShowAddPartner(false);
    setTimeout(() => setAdminSuccess(''), 4000);
  };

  const handleRegisterUser = (e: React.FormEvent) => {
    e.preventDefault();
    setAdminSuccess('');

    if (!uUsername || !uFullName || !uEmail || !uPhone) {
      return;
    }

    const newUser: AppUser = {
      id: `U-${Math.floor(100 + Math.random() * 900)}`,
      username: uUsername,
      fullName: uFullName,
      email: uEmail,
      role: uRole,
      active: true,
      phone: uPhone,
      region: uRole === UserRole.MANAGER ? 'National' : 'Kinshasa',
      partnerId: uRole === UserRole.PARTNER ? uPartnerId || 'P-101' : undefined
    };

    onAddUser(newUser);
    logActivity(user.id, user.fullName, user.role, "Création Utilisateur", `Création de l'utilisateur ${uFullName} (${uUsername})`);

    // Simulate invitation email to the Partner User
    setSentEmailModal({
      recipientName: uFullName,
      recipientEmail: uEmail,
      role: uRole === UserRole.MANAGER ? 'Manager Central' : 'Partenaire Actif',
      agencyName: uRole === UserRole.PARTNER ? (partners.find(p => p.id === uPartnerId)?.name || 'Partenaire Airtel') : 'Airtel Management',
      loginUrl: window.location.origin
    });

    setAdminSuccess(`Utilisateur ${uFullName} créé avec succès ! Un e-mail d'invitation a été envoyé.`);
    setUUsername('');
    setUFullName('');
    setUEmail('');
    setUPhone('');
    setShowAddUser(false);
    setTimeout(() => setAdminSuccess(''), 4000);
  };

  return (
    <div className="space-y-6" id="settings-module">
      {/* Title */}
      <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <Settings className="text-red-600 animate-spin" style={{ animationDuration: '15s' }} size={20} />
            {getTranslation('settingsTitle', lang)}
          </h2>
          <p className="text-xs text-slate-500">
            Personnalisez vos préférences d'affichage, sécurisez votre compte ou gérez le réseau d'utilisateurs Airtel.
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left column: Personal settings profile & password */}
        <div className="lg:col-span-1 space-y-4">
          {/* Language Selector */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-3">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <Globe size={14} className="text-red-600" />
              {getTranslation('changeLang', lang)}
            </h3>

            <div className="grid grid-cols-3 gap-2">
              {(['FR', 'EN', 'PT'] as Language[]).map((ln) => (
                <button
                  key={ln}
                  id={`lang-btn-${ln}`}
                  onClick={() => onLanguageChange(ln)}
                  className={`py-2 text-xs font-bold rounded-xl border transition-all cursor-pointer ${
                    lang === ln 
                      ? 'bg-red-600 text-white border-red-600 shadow-sm' 
                      : 'bg-white text-gray-600 border-gray-200 hover:bg-slate-50'
                  }`}
                >
                  {ln === 'FR' ? 'FR' : ln === 'EN' ? 'EN' : 'PT'}
                </button>
              ))}
            </div>
          </div>

          {/* Profile Form */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <User size={14} className="text-red-600" />
              {getTranslation('profileTitle', lang)}
            </h3>

            {profileSuccess && (
              <div className="p-2 bg-emerald-50 rounded-xl border border-emerald-100 text-[10px] text-emerald-800 font-medium">
                {profileSuccess}
              </div>
            )}

            <form onSubmit={handleProfileSave} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Nom complet</label>
                <input
                  id="profile-fullName"
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Téléphone</label>
                <input
                  id="profile-phone"
                  type="text"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">Email d'accès</label>
                <input
                  id="profile-email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <button
                id="save-profile-btn"
                type="submit"
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors"
              >
                Mettre à jour le profil
              </button>
            </form>
          </div>

          {/* Password modifier */}
          <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
            <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5 mb-1">
              <Lock size={14} className="text-red-600" />
              {getTranslation('changePassword', lang)}
            </h3>

            {passSuccess && (
              <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-100 text-[10px] text-emerald-800 font-semibold">
                {passSuccess}
              </div>
            )}

            {passError && (
              <div className="p-2.5 bg-red-50 rounded-xl border border-red-100 text-[10px] text-red-800 font-medium">
                {passError}
              </div>
            )}

            <form onSubmit={handlePasswordSave} className="space-y-3">
              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">{getTranslation('oldPassword', lang)}</label>
                <input
                  id="pass-old"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={oldPass}
                  onChange={(e) => setOldPass(e.target.value)}
                  className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">{getTranslation('newPassword', lang)}</label>
                <input
                  id="pass-new"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={newPass}
                  onChange={(e) => setNewPass(e.target.value)}
                  className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <div>
                <label className="block text-[10px] font-bold text-gray-500 uppercase mb-1">{getTranslation('confirmPassword', lang)}</label>
                <input
                  id="pass-confirm"
                  type="password"
                  required
                  placeholder="••••••••"
                  value={confirmPass}
                  onChange={(e) => setConfirmPass(e.target.value)}
                  className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500"
                />
              </div>

              <button
                id="save-password-btn"
                type="submit"
                className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl cursor-pointer transition-colors"
              >
                Changer mot de passe
              </button>
            </form>
          </div>

          {/* Technical Info */}
          <div className="p-4 bg-slate-50 border border-slate-100 rounded-2xl text-[10px] text-gray-500 space-y-1">
            <div><strong>{getTranslation('appVersion', lang)}:</strong> v2.4.0 Production</div>
            <div><strong>Sécurité:</strong> {getTranslation('buildInfo', lang)}</div>
            <div><strong>Statut DB:</strong> Synchronisation Cloud Sandbox active</div>
          </div>
        </div>

        {/* Right column: Manager exclusive administration */}
        <div className="lg:col-span-2 space-y-4">
          {isManager ? (
            <div className="space-y-4">
              {/* Manager Console Rules */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1.5">
                  <Shield size={14} className="text-red-600 animate-pulse" />
                  {getTranslation('managerConsole', lang)}
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Rule 1: Force OTP */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <strong className="text-xs text-slate-800 block">Forcer OTP pour SIM Swap</strong>
                      <span className="text-[10px] text-gray-400">Exige une double authentification client</span>
                    </div>
                    <button
                      id="toggle-force-otp-btn"
                      onClick={onToggleForceOtp}
                      className="text-red-600 hover:scale-105 transition-all cursor-pointer"
                    >
                      {forceOtp ? <ToggleRight size={38} className="text-[#D51C29]" /> : <ToggleLeft size={38} className="text-gray-400" />}
                    </button>
                  </div>

                  {/* Rule 2: Auto approval KYC */}
                  <div className="p-4 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                    <div>
                      <strong className="text-xs text-slate-800 block">Approbation automatique KYC</strong>
                      <span className="text-[10px] text-gray-400">Valide instantanément sans action manager</span>
                    </div>
                    <button
                      id="toggle-auto-approval-btn"
                      onClick={onToggleAutoApproval}
                      className="text-red-600 hover:scale-105 transition-all cursor-pointer"
                    >
                      {autoApproval ? <ToggleRight size={38} className="text-[#D51C29]" /> : <ToggleLeft size={38} className="text-gray-400" />}
                    </button>
                  </div>
                </div>
              </div>

              {/* Admin Success banners */}
              {adminSuccess && (
                <div className="p-4 bg-emerald-100 border border-emerald-200 rounded-2xl flex items-center gap-2.5 text-xs text-emerald-800 font-bold">
                  <CheckCircle2 size={16} />
                  {adminSuccess}
                </div>
              )}

              {/* Partner Management (Gestion des partenaires) */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                    {getTranslation('partnersList', lang)}
                  </h3>
                  <button
                    id="show-add-partner-btn"
                    onClick={() => setShowAddPartner(!showAddPartner)}
                    className="text-xs font-bold text-[#D51C29] flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <PlusCircle size={14} />
                    {getTranslation('addPartner', lang)}
                  </button>
                </div>

                {/* Secure Login Link Box */}
                <div className="p-4 bg-red-50/40 border border-red-100/80 rounded-2xl space-y-3">
                  <div className="space-y-1">
                    <h4 className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <Mail size={13} className="text-[#D51C29]" />
                      Lien d'Accès de l'Application (Airtel Partners)
                    </h4>
                    <p className="text-[10px] text-slate-500 leading-relaxed">
                      Ce lien dynamique s'adapte automatiquement à votre environnement d'exécution (Development ou Partagé). Partagez ce lien avec vos partenaires.
                    </p>
                  </div>
                  <div className="flex gap-2">
                    <input 
                      type="text" 
                      readOnly 
                      value={window.location.origin} 
                      className="flex-1 bg-white border border-slate-200 text-[10px] text-slate-600 font-mono px-3 py-1.5 rounded-lg select-all"
                    />
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard.writeText(window.location.origin);
                        setCopiedLink(true);
                        setTimeout(() => setCopiedLink(false), 2500);
                      }}
                      className="px-3 py-1.5 bg-[#D51C29] hover:bg-red-700 active:scale-95 text-white text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer shadow-xs shrink-0"
                    >
                      {copiedLink ? <Check size={12} /> : <Copy size={12} />}
                      <span>{copiedLink ? "Copié !" : "Copier"}</span>
                    </button>
                  </div>
                  <div className="p-2.5 bg-yellow-50 border border-yellow-100 rounded-xl text-[9px] text-yellow-800 leading-normal font-medium">
                    💡 <strong>Note de connexion :</strong> Si vous testez l'application dans l'aperçu AI Studio et que vous rencontrez un problème d'accès, cliquez sur le bouton <span className="font-bold">"Ouvrir dans un nouvel onglet"</span> en haut à droite de l'aperçu, puis copiez l'adresse URL complète depuis votre barre de navigation.
                  </div>
                </div>

                {showAddPartner && (
                  <form onSubmit={handleRegisterPartner} className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3">
                    <h4 className="text-[11px] font-bold text-gray-700 uppercase">Créer une fiche Agence Partenaire</h4>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Raison sociale</label>
                        <input
                          id="partner-name-input"
                          type="text"
                          required
                          placeholder="Nom de l'agence (ex: Lubumbashi Tech)"
                          value={pName}
                          onChange={(e) => setPName(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Code Agence</label>
                        <input
                          id="partner-code-input"
                          type="text"
                          required
                          placeholder="Code (ex: P105)"
                          value={pCode}
                          onChange={(e) => setPCode(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Gérant / Responsable</label>
                        <input
                          id="partner-manager-input"
                          type="text"
                          required
                          placeholder="Nom complet du gérant"
                          value={pManager}
                          onChange={(e) => setPManager(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Email du gérant</label>
                        <input
                          id="partner-email-input"
                          type="email"
                          required
                          placeholder="gérant@email.com"
                          value={pEmail}
                          onChange={(e) => setPEmail(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Région</label>
                        <select
                          id="partner-region-input"
                          value={pRegion}
                          onChange={(e) => setPRegion(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        >
                          <option value="Kinshasa">Kinshasa</option>
                          <option value="Katanga">Katanga</option>
                          <option value="Nord-Kivu">Nord-Kivu</option>
                          <option value="Bas-Congo">Bas-Congo</option>
                        </select>
                      </div>
                      <div>
                        <label className="block text-[9px] font-bold text-slate-400 uppercase mb-1">Téléphone de contact</label>
                        <input
                          id="partner-phone-input"
                          type="text"
                          required
                          placeholder="Contact de contact"
                          value={pPhone}
                          onChange={(e) => setPPhone(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                    </div>

                    <button
                      id="save-new-partner-btn"
                      type="submit"
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                    >
                      Ajouter l'agence & Envoyer l'E-mail
                    </button>
                  </form>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-150 text-gray-400 uppercase tracking-wider text-[9px] font-bold">
                        <th className="py-2">Code</th>
                        <th className="py-2">Raison sociale</th>
                        <th className="py-2">Gérant</th>
                        <th className="py-2">Activités</th>
                        <th className="py-2 text-right">Statut / Action</th>
                      </tr>
                    </thead>
                    <tbody>
                      {partners.map((partner) => (
                        <tr key={partner.id} className="border-b border-gray-50">
                          <td className="py-2.5 font-mono font-bold text-slate-800">{partner.code}</td>
                          <td className="py-2.5 font-medium">{partner.name} ({partner.region})</td>
                          <td className="py-2.5 text-gray-500">{partner.managerName}</td>
                          <td className="py-2.5 text-gray-500 font-mono text-[10px]">
                            {partner.kycCount} KYC / {partner.simSwapCount} Swaps
                          </td>
                          <td className="py-2.5 text-right">
                            <button
                              id={`toggle-partner-${partner.id}`}
                              onClick={() => onTogglePartnerStatus(partner.id)}
                              className={`px-2.5 py-1 rounded-md text-[9px] font-bold uppercase cursor-pointer flex items-center gap-1 ml-auto ${
                                partner.status === 'Active'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200 hover:bg-emerald-100'
                                  : 'bg-red-50 text-red-700 border border-red-200 hover:bg-red-100'
                              }`}
                            >
                              {partner.status === 'Active' ? <UserCheck size={11} /> : <UserX size={11} />}
                              {partner.status}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* User Management (Gestion des utilisateurs) */}
              <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
                <div className="flex justify-between items-center">
                  <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider">
                    {getTranslation('usersList', lang)}
                  </h3>
                  <button
                    id="show-add-user-btn"
                    onClick={() => setShowAddUser(!showAddUser)}
                    className="text-xs font-bold text-[#D51C29] flex items-center gap-1 hover:underline cursor-pointer"
                  >
                    <PlusCircle size={14} />
                    {getTranslation('addUser', lang)}
                  </button>
                </div>

                {showAddUser && (
                  <form onSubmit={handleRegisterUser} className="p-4 bg-slate-50 rounded-xl border border-slate-150 space-y-3">
                    <h4 className="text-[11px] font-bold text-gray-700 uppercase">Créer une fiche Utilisateur</h4>
                    
                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <input
                          id="user-username-input"
                          type="email"
                          required
                          placeholder="Email (Identifiant)"
                          value={uUsername}
                          onChange={(e) => setUUsername(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <input
                          id="user-fullname-input"
                          type="text"
                          required
                          placeholder="Nom complet"
                          value={uFullName}
                          onChange={(e) => setUFullName(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <input
                          id="user-email-input"
                          type="email"
                          required
                          placeholder="Adresse email contact"
                          value={uEmail}
                          onChange={(e) => setUEmail(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                      <div>
                        <input
                          id="user-phone-input"
                          type="text"
                          required
                          placeholder="Contact mobile"
                          value={uPhone}
                          onChange={(e) => setUPhone(e.target.value)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-2 gap-3">
                      <div>
                        <select
                          id="user-role-input"
                          value={uRole}
                          onChange={(e) => setURole(e.target.value as any)}
                          className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white text-gray-700"
                        >
                          <option value={UserRole.PARTNER}>Profil Partenaire</option>
                          <option value={UserRole.MANAGER}>Profil Manager Central</option>
                        </select>
                      </div>
                      {uRole === UserRole.PARTNER && (
                        <div>
                          <select
                            id="user-partnerid-input"
                            value={uPartnerId}
                            onChange={(e) => setUPartnerId(e.target.value)}
                            className="w-full p-2 text-xs border border-gray-200 rounded-lg bg-white text-gray-700"
                          >
                            <option value="">Rattacher à une agence...</option>
                            {partners.map(p => (
                              <option key={p.id} value={p.id}>{p.name}</option>
                            ))}
                          </select>
                        </div>
                      )}
                    </div>

                    <button
                      id="save-new-user-btn"
                      type="submit"
                      className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg cursor-pointer transition-colors"
                    >
                      Enregistrer l'accès
                    </button>
                  </form>
                )}

                <div className="overflow-x-auto">
                  <table className="w-full text-left text-xs">
                    <thead>
                      <tr className="border-b border-gray-150 text-gray-400 uppercase tracking-wider text-[9px] font-bold">
                        <th className="py-2">Utilisateur</th>
                        <th className="py-2">Rôle</th>
                        <th className="py-2">Contact</th>
                        <th className="py-2 text-right">Etat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id} className="border-b border-gray-50">
                          <td className="py-2.5">
                            <strong className="text-slate-800 block">{u.fullName}</strong>
                            <span className="text-[10px] text-gray-400 font-mono">{u.username}</span>
                          </td>
                          <td className="py-2.5">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[9px] font-bold uppercase tracking-wider ${
                              u.role === UserRole.MANAGER ? 'bg-purple-50 text-purple-700' : 'bg-blue-50 text-blue-700'
                            }`}>
                              {u.role}
                            </span>
                          </td>
                          <td className="py-2.5 text-gray-500 font-mono text-[10px]">{u.phone}</td>
                          <td className="py-2.5 text-right font-bold text-emerald-600">Actif</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          ) : (
            <div className="bg-white border border-slate-100 rounded-2xl p-6 shadow-xs flex flex-col items-center justify-center text-center">
              <Shield size={36} className="text-gray-300 mb-2" />
              <h3 className="text-sm font-extrabold text-slate-800">Console d'administration verrouillée</h3>
              <p className="text-xs text-gray-500 max-w-sm mt-1">
                Seuls les managers centraux Airtel Partners sont autorisés à configurer les règles de validation et à auditer le réseau d'agences d'activation.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Visual Email Invitation Modal Simulation */}
      {sentEmailModal && (
        <div className="fixed inset-0 bg-slate-900/65 backdrop-blur-xs flex items-center justify-center p-4 z-50 animate-fade-in print:hidden">
          <div className="bg-white rounded-3xl shadow-2xl border border-slate-100 max-w-lg w-full overflow-hidden animate-scale-up">
            {/* Header */}
            <div className="bg-[#D51C29] p-5 text-white flex justify-between items-center animate-fade-in">
              <div className="flex items-center gap-2">
                <Mail size={18} className="animate-bounce" />
                <span className="font-extrabold text-xs tracking-wide uppercase">Email d'Invitation Envoyé !</span>
              </div>
              <button 
                onClick={() => setSentEmailModal(null)}
                className="p-1 hover:bg-white/10 rounded-lg transition-colors text-white cursor-pointer"
                title="Fermer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Email Metadata */}
            <div className="p-4 bg-slate-50 border-b border-slate-100 text-[11px] space-y-1.5 font-mono text-slate-600">
              <div><strong>De :</strong> Airtel Executive Portals &lt;no-reply@airtel.com&gt;</div>
              <div><strong>Pour :</strong> {sentEmailModal.recipientName} &lt;{sentEmailModal.recipientEmail}&gt;</div>
              <div><strong>Sujet :</strong> Vos accès sécurisés Airtel Partners ({sentEmailModal.role})</div>
            </div>

            {/* Email Body Content */}
            <div className="p-6 space-y-4 text-xs text-slate-700 leading-relaxed max-h-[350px] overflow-y-auto">
              <div className="w-12 h-12 bg-red-50 rounded-full flex items-center justify-center mx-auto text-[#D51C29] mb-1 shadow-xs">
                <Mail size={22} />
              </div>

              <p className="font-bold text-slate-900">
                Bonjour {sentEmailModal.recipientName},
              </p>

              <p>
                Votre compte d'accès en tant que <strong className="text-red-600 font-extrabold">{sentEmailModal.role}</strong> pour l'agence <strong>{sentEmailModal.agencyName || 'Airtel Partners'}</strong> a été créé et activé par notre Manager Exécutive, <strong>ALPHA GUSTAVE</strong>.
              </p>

              <div className="p-4 bg-red-50/50 border border-dashed border-red-200/60 rounded-2xl space-y-2">
                <div className="font-bold text-[10px] text-red-700 uppercase tracking-wider">Vos Identifiants d'Accès :</div>
                <div className="font-mono space-y-1 text-slate-800 text-[11px]">
                  <div><strong>Identifiant :</strong> <span className="font-bold text-slate-900">{sentEmailModal.recipientEmail}</span></div>
                  <div><strong>Mot de passe :</strong> <span className="bg-red-100 text-red-800 px-1.5 py-0.5 rounded font-bold">partner123</span></div>
                </div>
              </div>

              <p>
                Vous pouvez vous connecter à la plateforme d'activation dès aujourd'hui pour enregistrer les KYC clients et effectuer des SIM Swaps.
              </p>

              <div className="pt-2 text-center">
                <a 
                  href={sentEmailModal.loginUrl} 
                  target="_blank" 
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#D51C29] text-white hover:bg-red-700 font-extrabold rounded-xl shadow-md transition-all text-xs"
                >
                  <ExternalLink size={13} />
                  Accéder au Portail d'Accueil
                </a>
              </div>

              <hr className="border-slate-100 mt-4" />

              <div className="text-[10px] text-slate-400 space-y-0.5 font-mono">
                <p>Ceci est une notification officielle automatisée d'Airtel Telecom.</p>
                <p>Support : support-partners@airtel.com | Manager Exécutive : ALPHA GUSTAVE (ID: 2323670)</p>
              </div>
            </div>

            {/* Actions Footer */}
            <div className="bg-slate-50 p-4 border-t border-slate-100 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => {
                  navigator.clipboard.writeText(`Identifiant: ${sentEmailModal.recipientEmail}\nMot de passe: partner123\nLien: ${sentEmailModal.loginUrl}`);
                  setAdminSuccess("Identifiants copiés !");
                  setTimeout(() => setAdminSuccess(''), 3000);
                  setSentEmailModal(null);
                }}
                className="px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer shadow-xs flex items-center gap-1.5"
              >
                <Copy size={13} />
                <span>Copier les accès & Fermer</span>
              </button>
              <button
                type="button"
                onClick={() => setSentEmailModal(null)}
                className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 text-xs font-bold rounded-xl transition-all cursor-pointer"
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
