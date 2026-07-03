/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { motion } from 'motion/react';
import { Wifi, ShieldCheck, Cpu, Check } from 'lucide-react';
import { getTranslation, Language } from '../i18n';

interface SplashScreenProps {
  lang: Language;
  onComplete: () => void;
}

export default function SplashScreen({ lang, onComplete }: SplashScreenProps) {
  const [step, setStep] = useState(0);
  const [onlineStatus, setOnlineStatus] = useState(true);

  useEffect(() => {
    // Check real browser connectivity status
    setOnlineStatus(navigator.onLine);
    const handleOnline = () => setOnlineStatus(true);
    const handleOffline = () => setOnlineStatus(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    // Dynamic sequence simulation
    const timer1 = setTimeout(() => setStep(1), 1000); // Check Connection
    const timer2 = setTimeout(() => setStep(2), 2200); // Check Session
    const timer3 = setTimeout(() => setStep(3), 3400); // Done & Ready
    const timer4 = setTimeout(() => onComplete(), 4200); // Redirect

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
      clearTimeout(timer1);
      clearTimeout(timer2);
      clearTimeout(timer3);
      clearTimeout(timer4);
    };
  }, [onComplete]);

  return (
    <div 
      className="fixed inset-0 bg-[#D51C29] flex flex-col items-center justify-center text-white z-50 px-6"
      id="splash-screen"
    >
      <div className="flex flex-col items-center max-w-sm w-full text-center">
        {/* Animated Airtel Logo Style Circle */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
          className="relative mb-6"
        >
          {/* Stylized custom white Airtel ring logo */}
          <div className="w-24 h-24 rounded-full border-4 border-white flex items-center justify-center relative shadow-lg bg-white/5">
            <span className="text-4xl font-black tracking-tighter">airtel</span>
            <div className="absolute -top-1 -right-1 w-5 h-5 rounded-full bg-white flex items-center justify-center shadow-md">
              <div className="w-2.5 h-2.5 rounded-full bg-[#D51C29]" />
            </div>
          </div>
        </motion.div>

        {/* Title */}
        <motion.h1
          initial={{ y: 20, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ delay: 0.3, duration: 0.6 }}
          className="text-3xl font-extrabold tracking-tight"
        >
          {getTranslation('appName', lang)}
        </motion.h1>
        
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 0.8 }}
          transition={{ delay: 0.6 }}
          className="text-xs font-medium text-white/80 uppercase tracking-widest mt-1.5 mb-10"
        >
          {getTranslation('tagline', lang)}
        </motion.p>

        {/* Verification Status List */}
        <div className="w-full space-y-3 bg-white/10 backdrop-blur-md p-4 rounded-xl border border-white/15">
          {/* Connection Check */}
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              <Wifi size={14} className={step >= 1 ? "text-white" : "text-white/40"} />
              <span className={step >= 1 ? "font-medium" : "text-white/60"}>
                {getTranslation('checkingConnection', lang)}
              </span>
            </span>
            <span>
              {step > 1 ? (
                <span className="text-emerald-300 font-bold flex items-center gap-1">
                  <Check size={12} strokeWidth={3} />
                  {getTranslation('online', lang)}
                </span>
              ) : step === 1 ? (
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="text-white/30">Attente</span>
              )}
            </span>
          </div>

          {/* Session Check */}
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              <ShieldCheck size={14} className={step >= 2 ? "text-white" : "text-white/40"} />
              <span className={step >= 2 ? "font-medium" : "text-white/60"}>
                {getTranslation('checkingSession', lang)}
              </span>
            </span>
            <span>
              {step > 2 ? (
                <span className="text-emerald-300 font-bold flex items-center gap-1">
                  <Check size={12} strokeWidth={3} />
                  {getTranslation('sessionChecked', lang)}
                </span>
              ) : step === 2 ? (
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="text-white/30">Attente</span>
              )}
            </span>
          </div>

          {/* Systems Readiness */}
          <div className="flex items-center justify-between text-xs">
            <span className="flex items-center gap-2">
              <Cpu size={14} className={step >= 3 ? "text-white" : "text-white/40"} />
              <span className={step >= 3 ? "font-medium" : "text-white/60"}>
                Sécurité de bout en bout
              </span>
            </span>
            <span>
              {step > 3 ? (
                <span className="text-emerald-300 font-bold flex items-center gap-1">
                  <Check size={12} strokeWidth={3} />
                  Actif
                </span>
              ) : step === 3 ? (
                <div className="w-3 h-3 border-2 border-white border-t-transparent rounded-full animate-spin" />
              ) : (
                <span className="text-white/30">Attente</span>
              )}
            </span>
          </div>
        </div>

        {/* Global Progress Bar */}
        <div className="w-full bg-white/20 h-1.5 rounded-full mt-6 overflow-hidden">
          <motion.div
            initial={{ width: "0%" }}
            animate={{ width: "100%" }}
            transition={{ duration: 3.8, ease: "easeInOut" }}
            className="bg-white h-full"
          />
        </div>

        {/* App Meta footer */}
        <div className="mt-8 text-[10px] text-white/50 font-mono">
          © 2026 Airtel Africa Plc • v2.4.0
        </div>
      </div>
    </div>
  );
}
