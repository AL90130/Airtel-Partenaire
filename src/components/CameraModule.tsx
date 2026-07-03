/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useEffect } from 'react';
import { Camera, RefreshCw, UploadCloud, CheckCircle, AlertCircle, FileText } from 'lucide-react';
import { getTranslation, Language } from '../i18n';

interface CameraModuleProps {
  lang: Language;
  type: 'portrait' | 'id_front' | 'id_back';
  onCapture: (imageBase64: string) => void;
  savedImage?: string;
}

// Preset assets for premium sandbox/prototype fallback
const PRESETS = {
  portrait: [
    { name: 'Client Alice', url: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?auto=format&fit=crop&q=80&w=400' },
    { name: 'Client Bruno', url: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=400' },
    { name: 'Client Clara', url: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?auto=format&fit=crop&q=80&w=400' }
  ],
  id_front: [
    { name: 'CNI Recto Preset A', url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250" style="background:%23EEF2F6;border-radius:12px;font-family:sans-serif"><rect x="15" y="15" width="370" height="220" rx="10" fill="white" stroke="%23CBD5E1" stroke-width="2"/><rect x="0" y="15" width="400" height="35" fill="%23D51C29"/><text x="25" y="38" fill="white" font-weight="bold" font-size="14">REPUBLIQUE DEMOCRATIQUE DU CONGO</text><text x="25" y="70" fill="%231E293B" font-weight="bold" font-size="11">CARTE NATIONALE D\'IDENTITE</text><rect x="25" y="85" width="80" height="100" rx="5" fill="%23E2E8F0" stroke="%2394A3B8"/><circle cx="65" cy="120" r="20" fill="%2364748B"/><path d="M40 160 Q65 140 90 160 Z" fill="%2364748B"/><text x="125" y="100" fill="%23475569" font-size="11">NOM: KABORE</text><text x="125" y="120" fill="%23475569" font-size="11">PRENOM: ALICE</text><text x="125" y="140" fill="%23475569" font-size="11">N°: CNI-883921-A</text><text x="125" y="160" fill="%23475569" font-size="11">EXP: 12/2030</text></svg>' },
    { name: 'Passeport Preset B', url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250" style="background:%23F8FAFC;border-radius:12px;font-family:sans-serif"><rect x="15" y="15" width="370" height="220" rx="10" fill="%23FFF" stroke="%23CBD5E1" stroke-width="2"/><rect x="15" y="15" width="370" height="40" rx="4" fill="%231E293B"/><text x="30" y="40" fill="white" font-weight="bold" font-size="14">PASSPORT / PASSEPORT</text><rect x="30" y="80" width="80" height="100" rx="4" fill="%23E2E8F0"/><circle cx="70" cy="115" r="20" fill="%2394A3B8"/><path d="M45 155 Q70 135 95 155 Z" fill="%2394A3B8"/><text x="130" y="95" fill="%231E293B" font-size="11">SURNAME / NOM: DIALLO</text><text x="130" y="115" fill="%231E293B" font-size="11">GIVEN NAMES: BRUNO</text><text x="130" y="135" fill="%231E293B" font-size="11">PASSPORT NO: B-9920192</text><text x="130" y="155" fill="%231E293B" font-size="11">NATIONALITY: CONGOLESE</text></svg>' }
  ],
  id_back: [
    { name: 'CNI Verso Preset', url: 'data:image/svg+xml;utf8,<svg xmlns="http://www.w3.org/2000/svg" width="400" height="250" viewBox="0 0 400 250" style="background:%23EEF2F6;border-radius:12px;font-family:sans-serif"><rect x="15" y="15" width="370" height="220" rx="10" fill="white" stroke="%23CBD5E1" stroke-width="2"/><text x="25" y="45" fill="%23475569" font-weight="bold" font-size="10">ADRESSE: 45 AVENUE DES PARTENAIRES, KINSHASA</text><text x="25" y="65" fill="%23475569" font-size="10">EMISS: COMMUNE DE GOMBE</text><rect x="25" y="90" width="350" height="30" fill="%23F1F5F9" stroke="%23E2E8F0"/><text x="35" y="110" font-family="monospace" fill="%23334155" font-size="10">IDCDKABORE&lt;&lt;ALICE&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;</text><rect x="25" y="130" width="350" height="30" fill="%23F1F5F9" stroke="%23E2E8F0"/><text x="35" y="150" font-family="monospace" fill="%23334155" font-size="10">8839217M3012152CDG&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;&lt;2</text><circle cx="60" cy="205" r="15" fill="none" stroke="%2394A3B8" stroke-width="2"/><text x="85" y="210" fill="%2364748B" font-size="10">EMPREINTE DIGITALE</text></svg>' }
  ]
};

export default function CameraModule({ lang, type, onCapture, savedImage }: CameraModuleProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [hasCamera, setHasCamera] = useState<boolean | null>(null);
  const [isLive, setIsLive] = useState(false);
  const [captured, setCaptured] = useState(!!savedImage);
  const [previewUrl, setPreviewUrl] = useState<string>(savedImage || '');
  const [errorMsg, setErrorMsg] = useState('');
  const [isScanning, setIsScanning] = useState(false);

  // Stop video stream on unmount
  useEffect(() => {
    return () => {
      stopCamera();
    };
  }, []);

  const startCamera = async () => {
    setErrorMsg('');
    try {
      if (streamRef.current) {
        stopCamera();
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          facingMode: type === 'portrait' ? 'user' : 'environment',
          width: { ideal: 640 },
          height: { ideal: 480 }
        },
        audio: false
      });

      streamRef.current = stream;
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        videoRef.current.play();
      }
      setHasCamera(true);
      setIsLive(true);
      setCaptured(false);
    } catch (err) {
      console.warn("Camera API error:", err);
      setHasCamera(false);
      setErrorMsg("Accès caméra indisponible dans cet environnement (Sandbox/iFrame). Veuillez utiliser un preset ou l'import de fichier.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsLive(false);
  };

  const capturePhoto = () => {
    const video = videoRef.current;
    if (!video || !isLive) return;

    setIsScanning(true);

    setTimeout(() => {
      const canvas = document.createElement('canvas');
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setPreviewUrl(dataUrl);
        setCaptured(true);
        onCapture(dataUrl);
      }
      stopCamera();
      setIsScanning(false);
    }, 800); // scan delay for cool UX
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const result = event.target?.result as string;
      setPreviewUrl(result);
      setCaptured(true);
      onCapture(result);
    };
    reader.readAsDataURL(file);
  };

  const usePreset = (url: string) => {
    setIsScanning(true);
    setTimeout(() => {
      setPreviewUrl(url);
      setCaptured(true);
      onCapture(url);
      setIsScanning(false);
    }, 700);
  };

  const labelText = {
    portrait: "Portrait Client",
    id_front: "Identité Recto (Front)",
    id_back: "Identité Verso (Back)"
  }[type];

  return (
    <div className="w-full border border-gray-200 rounded-xl p-4 bg-white shadow-xs" id={`camera-${type}-wrapper`}>
      <div className="flex justify-between items-center mb-3">
        <h4 className="text-sm font-semibold text-gray-800 flex items-center gap-2">
          {type === 'portrait' ? <Camera className="text-red-600" size={16} /> : <FileText className="text-red-600" size={16} />}
          {labelText}
        </h4>
        {captured && (
          <span className="text-[11px] font-medium text-emerald-600 bg-emerald-50 px-2 py-0.5 rounded-full flex items-center gap-1">
            <CheckCircle size={11} />
            Terminé
          </span>
        )}
      </div>

      {/* Main Camera / Visual Sandbox Screen */}
      <div className="relative aspect-video w-full max-w-md mx-auto rounded-lg overflow-hidden bg-slate-900 border border-slate-800 flex flex-col items-center justify-center">
        {isLive ? (
          <div className="relative w-full h-full">
            <video
              id={`video-feed-${type}`}
              ref={videoRef}
              className="w-full h-full object-cover scale-x-[-1]"
              playsInline
              muted
            />
            {/* HUD Mask Guidelines */}
            <div className="absolute inset-0 pointer-events-none flex items-center justify-center">
              {type === 'portrait' ? (
                // Portrait face helper
                <div className="w-44 h-56 rounded-[50%] border-2 border-dashed border-red-500 bg-black/30 shadow-[0_0_0_9999px_rgba(15,23,42,0.6)]" />
              ) : (
                // Card scanning bounds helper
                <div className="w-4/5 aspect-[1.586/1] rounded-lg border-2 border-dashed border-red-500 bg-black/10 shadow-[0_0_0_9999px_rgba(15,23,42,0.6)]" />
              )}
            </div>
            
            {/* Live Indicator */}
            <div className="absolute top-2 left-2 flex items-center gap-1.5 bg-red-600/90 text-white text-[10px] uppercase tracking-wider font-bold px-2 py-0.5 rounded-full">
              <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
              Caméra en direct
            </div>
          </div>
        ) : captured ? (
          // Captured Preview
          <div className="relative w-full h-full flex items-center justify-center bg-slate-50">
            {previewUrl.startsWith('data:image/svg+xml') ? (
              <div className="w-full h-full flex items-center justify-center p-4" dangerouslySetInnerHTML={{ __html: previewUrl.split(',')[1] }} />
            ) : (
              <img
                src={previewUrl}
                alt="Captured"
                className="w-full h-full object-contain"
                referrerPolicy="no-referrer"
              />
            )}
          </div>
        ) : (
          // Idle / No Live Video State
          <div className="p-4 text-center">
            <div className="w-12 h-12 rounded-full bg-slate-800 flex items-center justify-center mx-auto mb-3 text-slate-400">
              {type === 'portrait' ? <Camera size={22} /> : <FileText size={22} />}
            </div>
            <p className="text-xs text-slate-300 font-medium mb-1">Pas de caméra active</p>
            <p className="text-[10px] text-slate-400 max-w-xs mx-auto">
              Utilisez les boutons ci-dessous pour démarrer la caméra, importer un document, ou cliquer sur un Preset de démonstration rapide.
            </p>
          </div>
        )}

        {/* Scan Laser Overlay animation */}
        {(isScanning || isLive) && (
          <div className="absolute left-0 right-0 h-0.5 bg-red-500 shadow-[0_0_8px_#EF4444] animate-[bounce_2s_infinite] pointer-events-none" />
        )}
      </div>

      {/* Control Buttons */}
      <div className="mt-3 flex flex-wrap gap-2 justify-center">
        {/* Real Camera Button */}
        <button
          id={`start-camera-${type}`}
          type="button"
          onClick={isLive ? capturePhoto : startCamera}
          className="flex items-center gap-1.5 px-3 py-1.5 bg-red-600 hover:bg-red-700 active:scale-95 text-white text-xs font-medium rounded-lg transition-all shadow-sm cursor-pointer"
        >
          {isLive ? (
            <>
              <CheckCircle size={13} />
              Prendre la photo
            </>
          ) : (
            <>
              <Camera size={13} />
              Démarrer Caméra
            </>
          )}
        </button>

        {isLive && (
          <button
            type="button"
            onClick={stopCamera}
            className="px-2.5 py-1.5 border border-slate-300 text-slate-700 hover:bg-slate-50 text-xs rounded-lg transition-colors cursor-pointer"
          >
            Annuler
          </button>
        )}

        {/* File Uploader Fallback */}
        <label className="flex items-center gap-1.5 px-3 py-1.5 border border-gray-300 hover:border-red-600 hover:bg-red-50/20 text-gray-700 text-xs font-medium rounded-lg transition-all cursor-pointer">
          <UploadCloud size={13} className="text-gray-500" />
          Importer fichier
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </label>
      </div>

      {/* Preset Pickers for lightning-fast testing */}
      {!isLive && (
        <div className="mt-4 border-t border-gray-100 pt-3">
          <p className="text-[10px] text-gray-500 font-mono mb-2 text-center uppercase tracking-wider">
            ⚡ Presets rapides pour démonstration
          </p>
          <div className="flex gap-2 justify-center flex-wrap">
            {PRESETS[type].map((preset, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => usePreset(preset.url)}
                className="text-[10px] font-medium text-gray-600 hover:text-red-600 hover:bg-red-50 border border-gray-200 hover:border-red-200 px-2.5 py-1 rounded-md bg-gray-50/50 transition-all cursor-pointer"
              >
                {preset.name}
              </button>
            ))}
          </div>
        </div>
      )}

      {errorMsg && (
        <p className="mt-2 text-[10px] text-amber-600 bg-amber-50 rounded-md p-1.5 flex items-start gap-1">
          <AlertCircle size={12} className="shrink-0 mt-0.5" />
          <span>{errorMsg}</span>
        </p>
      )}
    </div>
  );
}
