/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Lock, Mail, AlertTriangle, Key, KeyRound, Globe, PhoneCall } from 'lucide-react';
import { getTranslation, Language } from '../i18n';
import { User, UserRole } from '../types';
import { getDatabase, logActivity } from '../utils';

interface LoginScreenProps {
  lang: Language;
  onLanguageChange: (lang: Language) => void;
  onLoginSuccess: (user: User) => void;
}

export default function LoginScreen({ lang, onLanguageChange, onLoginSuccess }: LoginScreenProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [useOtpMode, setUseOtpMode] = useState(false);
  const [otpSent, setOtpSent] = useState(false);
  const [otpCodeInput, setOtpCodeInput] = useState('');
  const [generatedOtp, setGeneratedOtp] = useState('');
  
  // Failed attempts tracking
  const [failedAttempts, setFailedAttempts] = useState(0);
  const [lockoutTimeLeft, setLockoutTimeLeft] = useState(0);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  // Lockout countdown timer
  useEffect(() => {
    if (lockoutTimeLeft <= 0) return;
    const interval = setInterval(() => {
      setLockoutTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(interval);
          setFailedAttempts(0); // Reset failure counter on unlock
          setErrorMsg('');
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(interval);
  }, [lockoutTimeLeft]);

  const triggerMockOtp = () => {
    if (!username) {
      setErrorMsg(lang === 'FR' ? "Veuillez d'abord saisir votre identifiant/email." : "Please enter your username first.");
      return;
    }
    const code = Math.floor(1000 + Math.random() * 9000).toString();
    setGeneratedOtp(code);
    setOtpSent(true);
    setErrorMsg('');
    setInfoMsg(lang === 'FR' ? `SMS envoyé ! Utilisez le code OTP : ${code}` : `SMS Sent! Use OTP code: ${code}`);
    
    // Clear notification after 15s
    setTimeout(() => {
      setInfoMsg('');
    }, 15000);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    // Check if account locked
    if (lockoutTimeLeft > 0) {
      return;
    }

    const db = getDatabase();

    // Find user in mock database
    const user = db.users.find(u => u.username.toLowerCase() === username.trim().toLowerCase());

    if (!user) {
      handleFailedAttempt();
      return;
    }

    // Process normal password mode
    if (!useOtpMode) {
      const isManagerCred = (username.toLowerCase() === 'alphagustave90@gmail.com' || username.toLowerCase() === 'manager@airtel.com') && password === 'manager123';
      const isPartnerCred = username.toLowerCase() === 'partner@airtel.com' && password === 'partner123';
      const isP102Cred = username.toLowerCase() === 'p102@airtel.com' && password === 'partner123';

      if (isManagerCred || isPartnerCred || isP102Cred) {
        completeLogin(user);
      } else {
        handleFailedAttempt();
      }
    } else {
      // Process OTP verification
      if (otpCodeInput === generatedOtp && generatedOtp !== '') {
        completeLogin(user);
      } else {
        setErrorMsg(lang === 'FR' ? "Code OTP incorrect." : "Invalid OTP Code.");
        setFailedAttempts(prev => prev + 1);
        if (failedAttempts + 1 >= 3) {
          triggerLockout();
        }
      }
    }
  };

  const handleFailedAttempt = () => {
    const nextFailed = failedAttempts + 1;
    setFailedAttempts(nextFailed);
    if (nextFailed >= 3) {
      triggerLockout();
    } else {
      setErrorMsg(
        lang === 'FR'
          ? `Identifiant ou mot de passe incorrect. (${3 - nextFailed} tentatives restantes)`
          : `Incorrect username or password. (${3 - nextFailed} attempts remaining)`
      );
    }
  };

  const triggerLockout = () => {
    setLockoutTimeLeft(30); // 30s lockout
    setErrorMsg(
      lang === 'FR'
        ? "Compte temporairement bloqué suite à 3 tentatives infructueuses. Veuillez patienter 30 secondes."
        : "Account temporarily locked due to 3 failed attempts. Please wait 30 seconds."
    );
    setInfoMsg('');
    setOtpSent(false);
  };

  const completeLogin = (user: User) => {
    logActivity(user.id, user.fullName, user.role, "Connexion", `Connexion sécurisée réussie (Rôle: ${user.role})`);
    onLoginSuccess(user);
  };

  const autofill = (type: 'manager' | 'partner') => {
    if (lockoutTimeLeft > 0) return;
    setErrorMsg('');
    setInfoMsg('');
    if (type === 'manager') {
      setUsername('alphagustave90@gmail.com');
      setPassword('manager123');
    } else {
      setUsername('partner@airtel.com');
      setPassword('partner123');
    }
  };

  const forgotPasswordMsg = () => {
    setInfoMsg(
      lang === 'FR'
        ? "Demande de réinitialisation envoyée à l'administrateur système Airtel."
        : "Password reset request submitted to your Airtel system administrator."
    );
  };

  return (
    <div 
      className="min-h-screen bg-slate-50 flex items-center justify-center p-4 sm:p-6"
      id="login-screen-container"
    >
      <div className="w-full max-w-md bg-white rounded-2xl shadow-xl border border-slate-100 overflow-hidden">
        {/* Banner with Language Picker */}
        <div className="bg-[#D51C29] p-6 text-white relative">
          <div className="absolute top-4 right-4 flex items-center gap-1.5 bg-black/10 px-2 py-1 rounded-lg border border-white/10 text-xs">
            <Globe size={13} />
            <select 
              id="lang-select"
              value={lang} 
              onChange={(e) => onLanguageChange(e.target.value as Language)}
              className="bg-transparent text-white font-semibold focus:outline-none cursor-pointer"
            >
              <option value="FR" className="text-slate-800 font-medium">Français</option>
              <option value="EN" className="text-slate-800 font-medium">English</option>
              <option value="PT" className="text-slate-800 font-medium">Português</option>
            </select>
          </div>

          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-full bg-white flex items-center justify-center shadow-md">
              <span className="text-[#D51C29] font-black text-lg tracking-tighter">airtel</span>
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight">
                {getTranslation('appName', lang)}
              </h2>
              <p className="text-[11px] text-white/70 font-mono tracking-wide">
                {getTranslation('tagline', lang)}
              </p>
            </div>
          </div>
        </div>

        {/* Form Body */}
        <div className="p-6">
          <h3 className="text-sm font-semibold text-gray-800 uppercase tracking-wider mb-4 border-b border-gray-100 pb-2">
            {getTranslation('loginTitle', lang)}
          </h3>

          <form onSubmit={handleLoginSubmit} className="space-y-4">
            {/* Username/Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                {getTranslation('username', lang)}
              </label>
              <div className="relative">
                <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                  <Mail size={16} />
                </span>
                <input
                  id="login-username"
                  type="email"
                  required
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="ex: partner@airtel.com"
                  disabled={lockoutTimeLeft > 0}
                  className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors bg-gray-50/50 disabled:opacity-50 disabled:cursor-not-allowed"
                />
              </div>
            </div>

            {/* OTP Mode toggle & Inputs */}
            {!useOtpMode ? (
              // Normal Password Input
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1.5">
                  {getTranslation('password', lang)}
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                    <Lock size={16} />
                  </span>
                  <input
                    id="login-password"
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    disabled={lockoutTimeLeft > 0}
                    className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors bg-gray-50/50 disabled:opacity-50 disabled:cursor-not-allowed"
                  />
                </div>
              </div>
            ) : (
              // OTP SMS input Mode
              <div className="space-y-2">
                <label className="block text-xs font-semibold text-gray-700">
                  {getTranslation('otpCode', lang)}
                </label>
                <div className="flex gap-2">
                  <div className="relative flex-1">
                    <span className="absolute inset-y-0 left-0 pl-3 flex items-center text-gray-400">
                      <KeyRound size={16} />
                    </span>
                    <input
                      id="login-otp"
                      type="text"
                      maxLength={6}
                      required={otpSent}
                      placeholder={otpSent ? "ex: 8839" : "Saisir code après envoi"}
                      value={otpCodeInput}
                      onChange={(e) => setOtpCodeInput(e.target.value)}
                      disabled={!otpSent || lockoutTimeLeft > 0}
                      className="w-full pl-9 pr-4 py-2 text-sm border border-gray-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-red-500 transition-colors bg-gray-50/50 disabled:opacity-50 disabled:cursor-not-allowed"
                    />
                  </div>
                  <button
                    id="send-otp-btn"
                    type="button"
                    onClick={triggerMockOtp}
                    disabled={lockoutTimeLeft > 0}
                    className="px-3 py-2 border border-[#D51C29] hover:bg-red-50 text-[#D51C29] text-xs font-bold rounded-lg transition-all flex items-center gap-1 cursor-pointer disabled:opacity-50"
                  >
                    <PhoneCall size={13} />
                    {getTranslation('sendOtp', lang)}
                  </button>
                </div>
              </div>
            )}

            {/* Error notifications & Locking Countdowns */}
            {errorMsg && (
              <div className="p-3 bg-red-50 border border-red-100 rounded-lg flex items-start gap-2.5 text-xs text-red-600">
                <AlertTriangle size={15} className="shrink-0 mt-0.5" />
                <div>{errorMsg}</div>
              </div>
            )}

            {infoMsg && (
              <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-lg flex items-start gap-2.5 text-xs text-emerald-700 animate-pulse">
                <Key size={15} className="shrink-0 mt-0.5" />
                <div className="font-semibold">{infoMsg}</div>
              </div>
            )}

            {lockoutTimeLeft > 0 && (
              <div className="p-2 bg-amber-50 border border-amber-100 rounded-lg text-center text-xs font-bold text-amber-700 uppercase tracking-wider animate-pulse">
                {getTranslation('lockedOut', lang).replace('{seconds}', lockoutTimeLeft.toString())}
              </div>
            )}

            {/* Actions Buttons */}
            <div className="flex justify-between items-center text-xs">
              <button
                id="forgot-password-btn"
                type="button"
                onClick={forgotPasswordMsg}
                className="text-gray-500 hover:text-red-600 font-medium transition-colors cursor-pointer"
              >
                {getTranslation('forgotPassword', lang)}
              </button>

              <button
                id="toggle-otp-mode-btn"
                type="button"
                onClick={() => {
                  setErrorMsg('');
                  setInfoMsg('');
                  setUseOtpMode(!useOtpMode);
                }}
                className="text-[#D51C29] hover:underline font-bold transition-colors cursor-pointer"
              >
                {useOtpMode ? getTranslation('backToPassword', lang) : getTranslation('useOtp', lang)}
              </button>
            </div>

            {/* Submit Button */}
            <button
              id="submit-login-btn"
              type="submit"
              disabled={lockoutTimeLeft > 0}
              className="w-full py-2.5 bg-[#D51C29] hover:bg-red-700 active:scale-98 text-white font-bold text-sm rounded-lg shadow-md transition-all flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <Lock size={15} />
              {getTranslation('loginBtn', lang)}
            </button>
          </form>

          {/* Quick Demo Accounts Fill - Beautiful Visual Aid */}
          <div className="mt-6 pt-5 border-t border-gray-100">
            <p className="text-[10px] text-gray-500 font-mono mb-2.5 text-center uppercase tracking-wider">
              ⚡ Compte d'accès rapide de démonstration
            </p>
            <div className="grid grid-cols-2 gap-2">
              <button
                id="demo-manager-btn"
                type="button"
                onClick={() => autofill('manager')}
                className="p-2 border border-dashed border-gray-200 rounded-lg text-left hover:border-red-500 hover:bg-red-50/20 transition-all cursor-pointer"
              >
                <div className="text-[10px] font-bold text-[#D51C29] uppercase">ALPHA GUSTAVE</div>
                <div className="text-[9px] text-gray-500 font-mono font-bold">alphagustave90@gmail.com</div>
                <div className="text-[9px] text-gray-400 font-mono">Pass: manager123</div>
              </button>
              
              <button
                id="demo-partner-btn"
                type="button"
                onClick={() => autofill('partner')}
                className="p-2 border border-dashed border-gray-200 rounded-lg text-left hover:border-red-500 hover:bg-red-50/20 transition-all cursor-pointer"
              >
                <div className="text-[10px] font-bold text-blue-600 uppercase">Partenaire</div>
                <div className="text-[9px] text-gray-500 font-mono">partner@airtel.com</div>
                <div className="text-[9px] text-gray-400 font-mono">Pass: partner123</div>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
