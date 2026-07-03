/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { Bell, Mail, Plus, Send, ShieldAlert, CheckCheck, Trash2, Megaphone } from 'lucide-react';
import { getTranslation, Language } from '../i18n';
import { User, UserRole, Notification } from '../types';

interface NotificationsModuleProps {
  lang: Language;
  user: User;
  notifications: Notification[];
  onAddNotification: (notif: Notification) => void;
  onMarkAllRead: () => void;
  onClearNotifications: () => void;
}

export default function NotificationsModule({ 
  lang, 
  user, 
  notifications, 
  onAddNotification, 
  onMarkAllRead, 
  onClearNotifications 
}: NotificationsModuleProps) {
  const [broadcastTitle, setBroadcastTitle] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');
  const [notifType, setNotifType] = useState<'info' | 'alert' | 'system'>('info');
  const [successMsg, setSuccessMsg] = useState('');

  const isManager = user.role === UserRole.MANAGER;

  const handleBroadcast = (e: React.FormEvent) => {
    e.preventDefault();
    if (!broadcastTitle || !broadcastMsg) return;

    const newNotif: Notification = {
      id: `N-${Date.now()}`,
      title: broadcastTitle,
      message: broadcastMsg,
      sender: user.fullName,
      senderRole: user.role,
      createdAt: new Date().toISOString(),
      read: false,
      type: notifType as any
    };

    onAddNotification(newNotif);
    setSuccessMsg(lang === 'FR' ? "Notification diffusée à tous les partenaires !" : "Alert broadcasted to all partners!");
    setBroadcastTitle('');
    setBroadcastMsg('');
    
    setTimeout(() => {
      setSuccessMsg('');
    }, 4000);
  };

  return (
    <div className="space-y-6" id="notifications-module">
      {/* Title */}
      <div className="border-b border-gray-100 pb-3 flex justify-between items-center">
        <div>
          <h2 className="text-lg font-extrabold text-slate-800 flex items-center gap-2">
            <Bell className="text-red-600" size={20} />
            {getTranslation('menuNotifications', lang)}
          </h2>
          <p className="text-xs text-slate-500">
            Messages de la direction Airtel, alertes réseau critiques et validation de vos dossiers.
          </p>
        </div>

        <div className="flex gap-2">
          <button
            id="mark-all-read-btn"
            onClick={onMarkAllRead}
            className="px-3 py-1.5 border border-gray-200 hover:border-red-600 hover:text-red-600 hover:bg-red-50/20 text-gray-600 text-xs font-semibold rounded-xl flex items-center gap-1 transition-all cursor-pointer"
          >
            <CheckCheck size={14} />
            Tout marquer lu
          </button>
          
          {isManager && (
            <button
              id="clear-all-notifs-btn"
              onClick={onClearNotifications}
              className="px-3 py-1.5 border border-red-200 text-red-600 hover:bg-red-50 text-xs font-semibold rounded-xl flex items-center gap-1 transition-all cursor-pointer"
            >
              <Trash2 size={14} />
              Effacer tout
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Notifications Feed */}
        <div className="lg:col-span-2 space-y-3">
          {notifications.length === 0 ? (
            <div className="bg-white border border-slate-100 rounded-2xl p-8 text-center text-gray-400">
              <Mail size={32} className="mx-auto mb-2 text-gray-300" />
              <p className="text-xs font-medium">Aucun message ou alerte en cours</p>
            </div>
          ) : (
            notifications.map((notif) => (
              <div 
                key={notif.id}
                className={`p-4 border rounded-2xl transition-all relative ${
                  notif.read 
                    ? 'bg-white border-gray-100 opacity-80' 
                    : 'bg-white border-red-200 shadow-2xs shadow-red-500/5'
                }`}
              >
                {/* Notif unread dot indicator */}
                {!notif.read && (
                  <span className="absolute top-4 right-4 w-2.5 h-2.5 rounded-full bg-red-600 animate-pulse" />
                )}

                <div className="flex gap-3 items-start">
                  {/* Badge Icons */}
                  <div className={`p-2 rounded-lg shrink-0 ${
                    notif.type === 'alert' 
                      ? 'bg-red-50 text-red-600' 
                      : notif.type === 'system' 
                        ? 'bg-amber-50 text-amber-600' 
                        : 'bg-blue-50 text-blue-600'
                  }`}>
                    <ShieldAlert size={16} />
                  </div>

                  <div className="space-y-1 pr-4">
                    <h4 className="text-xs font-bold text-slate-800 uppercase tracking-wide flex items-center gap-2">
                      {notif.title}
                      <span className="text-[9px] font-normal text-gray-400 font-mono">
                        {new Date(notif.createdAt).toLocaleDateString()}
                      </span>
                    </h4>
                    
                    <p className="text-xs text-gray-600 leading-relaxed pr-2">
                      {notif.message}
                    </p>

                    <div className="pt-1 text-[10px] text-gray-400">
                      Émis par : <strong className="text-slate-600">{notif.sender}</strong> ({notif.senderRole})
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Manager exclusive broadcast console */}
        <div className="lg:col-span-1">
          {isManager ? (
            <div className="bg-white border border-slate-100 rounded-2xl p-5 shadow-xs space-y-4">
              <h3 className="text-xs font-bold text-gray-800 uppercase tracking-wider flex items-center gap-1">
                <Megaphone size={14} className="text-red-600" />
                Diffuser une alerte réseau
              </h3>

              {successMsg && (
                <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-[11px] text-emerald-800 font-medium">
                  {successMsg}
                </div>
              )}

              <form onSubmit={handleBroadcast} className="space-y-3">
                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                    Titre du message
                  </label>
                  <input
                    id="broadcast-title"
                    type="text"
                    required
                    placeholder="ex: Problème d'activation réseau"
                    value={broadcastTitle}
                    onChange={(e) => setBroadcastTitle(e.target.value)}
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                    Type d'alerte
                  </label>
                  <select
                    id="broadcast-type"
                    value={notifType}
                    onChange={(e) => setNotifType(e.target.value as any)}
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500 text-gray-700"
                  >
                    <option value="info">Information (Bleu)</option>
                    <option value="alert">Alerte urgente (Rouge)</option>
                    <option value="system">Alerte Système (Orange)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[10px] font-bold text-gray-600 uppercase mb-1">
                    Contenu du message
                  </label>
                  <textarea
                    id="broadcast-msg"
                    required
                    rows={4}
                    placeholder="Saisissez les consignes réglementaires ou techniques..."
                    value={broadcastMsg}
                    onChange={(e) => setBroadcastMsg(e.target.value)}
                    className="w-full p-2 text-xs border border-gray-200 rounded-lg focus:outline-none focus:ring-1 focus:ring-red-500 focus:border-red-500"
                  />
                </div>

                <button
                  id="submit-broadcast-btn"
                  type="submit"
                  className="w-full py-2 bg-red-600 hover:bg-red-700 text-white font-bold text-xs rounded-xl flex items-center justify-center gap-1 cursor-pointer transition-colors"
                >
                  <Send size={12} />
                  Diffuser le message
                </button>
              </form>
            </div>
          ) : (
            <div className="bg-slate-50 border border-slate-150 rounded-2xl p-4 text-xs text-gray-500">
              <h4 className="font-bold text-slate-700 mb-1">Support de Communication</h4>
              <p className="leading-relaxed">
                Ce volet affiche les alertes réseau en temps réel diffusées par vos managers de région Airtel. Restez à l'affût des consignes réglementaires et techniques de validation.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
