/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useState, useEffect } from 'react';
import { 
  Compass, LayoutDashboard, UserPlus, RefreshCw, Bell, BarChart, 
  History, Settings, LogOut, Menu, X, ShieldAlert 
} from 'lucide-react';

import { getTranslation, Language } from './i18n';
import { User, UserRole, KYCRecord, SIMSwapRecord, Partner, Notification, ActivityLog } from './types';
import { getDatabase, saveDatabase, logActivity } from './utils';

// Import components
import SplashScreen from './components/SplashScreen';
import LoginScreen from './components/LoginScreen';
import Dashboard from './components/Dashboard';
import KYCModule from './components/KYCModule';
import SIMSwapModule from './components/SIMSwapModule';
import NotificationsModule from './components/NotificationsModule';
import ReportsModule from './components/ReportsModule';
import HistoryLogsModule from './components/HistoryLogsModule';
import SettingsModule from './components/SettingsModule';

export default function App() {
  const [lang, setLang] = useState<Language>('FR');
  const [viewState, setViewState] = useState<'SPLASH' | 'LOGIN' | 'WORKSPACE'>('SPLASH');
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [activeModule, setActiveModule] = useState<string>('DASHBOARD');
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Central Database State
  const [kycRecords, setKycRecords] = useState<KYCRecord[]>([]);
  const [swapRecords, setSwapRecords] = useState<SIMSwapRecord[]>([]);
  const [partners, setPartners] = useState<Partner[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [logs, setLogs] = useState<ActivityLog[]>([]);
  
  // Admin configurations
  const [forceOtp, setForceOtp] = useState(false);
  const [autoApproval, setAutoApproval] = useState(true);

  // Load database on mount
  useEffect(() => {
    const db = getDatabase();
    setKycRecords(db.kyc);
    setSwapRecords(db.swaps);
    setPartners(db.partners);
    setUsers(db.users);
    setNotifications(db.notifications);
    setLogs(db.logs);
    setForceOtp(db.settings.forceOtp);
    setAutoApproval(db.settings.autoApproval);
  }, []);

  // Synchronize database state to LocalStorage
  const syncDatabase = (updates: Partial<ReturnType<typeof getDatabase>>) => {
    const db = getDatabase();
    
    if (updates.kyc) {
      db.kyc = updates.kyc;
      setKycRecords(updates.kyc);
    }
    if (updates.swaps) {
      db.swaps = updates.swaps;
      setSwapRecords(updates.swaps);
    }
    if (updates.partners) {
      db.partners = updates.partners;
      setPartners(updates.partners);
    }
    if (updates.users) {
      db.users = updates.users;
      setUsers(updates.users);
    }
    if (updates.notifications) {
      db.notifications = updates.notifications;
      setNotifications(updates.notifications);
    }
    if (updates.logs) {
      db.logs = updates.logs;
      setLogs(updates.logs);
    }
    if (updates.settings) {
      db.settings = { ...db.settings, ...updates.settings };
      setForceOtp(db.settings.forceOtp);
      setAutoApproval(db.settings.autoApproval);
    }

    saveDatabase(db);
  };

  // Handlers
  const handleLoginSuccess = (user: User) => {
    setCurrentUser(user);
    setViewState('WORKSPACE');
    setActiveModule('DASHBOARD');
    
    // Refresh database logs list on login
    const db = getDatabase();
    setLogs(db.logs);
  };

  const handleLogout = () => {
    if (currentUser) {
      logActivity(currentUser.id, currentUser.fullName, currentUser.role, "Déconnexion", "Session clôturée de manière sécurisée.");
    }
    setCurrentUser(null);
    setViewState('LOGIN');
    setMobileMenuOpen(false);
  };

  const handleAddKycRecord = (newKyc: KYCRecord) => {
    const updatedKyc = [newKyc, ...kycRecords];
    
    // Also increment kycCount for the partner in list
    const updatedPartners = partners.map(p => {
      if (p.id === newKyc.partnerId) {
        return { ...p, kycCount: p.kycCount + 1 };
      }
      return p;
    });

    syncDatabase({ kyc: updatedKyc, partners: updatedPartners });
    
    // Refresh logs in UI
    const db = getDatabase();
    setLogs(db.logs);
  };

  const handleAddSwapRecord = (newSwap: SIMSwapRecord) => {
    const updatedSwaps = [newSwap, ...swapRecords];

    // Also increment simSwapCount for the partner in list
    const updatedPartners = partners.map(p => {
      if (p.id === newSwap.partnerId) {
        return { ...p, simSwapCount: p.simSwapCount + 1 };
      }
      return p;
    });

    syncDatabase({ swaps: updatedSwaps, partners: updatedPartners });

    // Refresh logs in UI
    const db = getDatabase();
    setLogs(db.logs);
  };

  const handleAddNotification = (newNotif: Notification) => {
    const updatedNotifs = [newNotif, ...notifications];
    syncDatabase({ notifications: updatedNotifs });
  };

  const handleMarkAllRead = () => {
    const updatedNotifs = notifications.map(n => ({ ...n, read: true }));
    syncDatabase({ notifications: updatedNotifs });
  };

  const handleClearNotifications = () => {
    syncDatabase({ notifications: [] });
  };

  const handleAddPartner = (newPartner: Partner) => {
    const updatedPartners = [newPartner, ...partners];
    syncDatabase({ partners: updatedPartners });
  };

  const handleTogglePartnerStatus = (partnerId: string) => {
    const updatedPartners = partners.map(p => {
      if (p.id === partnerId) {
        const nextStatus = p.status === 'Active' ? 'Suspended' : 'Active';
        logActivity(
          currentUser?.id || 'M-01',
          currentUser?.fullName || 'Manager',
          currentUser?.role || UserRole.MANAGER,
          "Statut Agence",
          `Modification statut de l'agence ${p.name} vers: ${nextStatus}`
        );
        return { ...p, status: nextStatus };
      }
      return p;
    });
    syncDatabase({ partners: updatedPartners });
    
    // Refresh logs in UI
    const db = getDatabase();
    setLogs(db.logs);
  };

  const handleAddUser = (newUser: User) => {
    const updatedUsers = [newUser, ...users];
    syncDatabase({ users: updatedUsers });
  };

  const handleUpdateProfile = (updatedUser: User) => {
    setCurrentUser(updatedUser);
    const updatedUsers = users.map(u => u.id === updatedUser.id ? updatedUser : u);
    syncDatabase({ users: updatedUsers });
  };

  const handleToggleForceOtp = () => {
    const nextVal = !forceOtp;
    logActivity(
      currentUser?.id || 'M-01',
      currentUser?.fullName || 'Manager',
      currentUser?.role || UserRole.MANAGER,
      "Config Système",
      `Changement paramètre Forcer OTP vers: ${nextVal}`
    );
    syncDatabase({ settings: { forceOtp: nextVal } } as any);
  };

  const handleToggleAutoApproval = () => {
    const nextVal = !autoApproval;
    logActivity(
      currentUser?.id || 'M-01',
      currentUser?.fullName || 'Manager',
      currentUser?.role || UserRole.MANAGER,
      "Config Système",
      `Changement paramètre Approbation Auto KYC vers: ${nextVal}`
    );
    syncDatabase({ settings: { autoApproval: nextVal } } as any);
  };

  // Notification count (unread)
  const unreadNotifCount = notifications.filter(n => !n.read).length;

  // Render navigation item helpers
  const renderNavIcon = (module: string) => {
    switch (module) {
      case 'DASHBOARD': return <LayoutDashboard size={16} />;
      case 'KYC': return <UserPlus size={16} />;
      case 'SIM_SWAP': return <RefreshCw size={16} />;
      case 'NOTIFICATIONS': return <Bell size={16} />;
      case 'REPORTS': return <BarChart size={16} />;
      case 'HISTORY': return <History size={16} />;
      case 'SETTINGS': return <Settings size={16} />;
      default: return <Compass size={16} />;
    }
  };

  const renderNavLabel = (module: string) => {
    switch (module) {
      case 'DASHBOARD': return getTranslation('menuDashboard', lang);
      case 'KYC': return getTranslation('menuKyc', lang);
      case 'SIM_SWAP': return getTranslation('menuSimSwap', lang);
      case 'NOTIFICATIONS': return getTranslation('menuNotifications', lang);
      case 'REPORTS': return getTranslation('menuReports', lang);
      case 'HISTORY': return getTranslation('menuHistory', lang);
      case 'SETTINGS': return getTranslation('menuSettings', lang);
      default: return module;
    }
  };

  const navModules = ['DASHBOARD', 'KYC', 'SIM_SWAP', 'REPORTS', 'NOTIFICATIONS', 'HISTORY', 'SETTINGS'];

  return (
    <div className="min-h-screen bg-slate-50 font-sans" id="app-root">
      {/* 1. Splash Screen Lifecycle */}
      {viewState === 'SPLASH' && (
        <SplashScreen lang={lang} onComplete={() => setViewState('LOGIN')} />
      )}

      {/* 2. Authentication Lifecycle */}
      {viewState === 'LOGIN' && (
        <LoginScreen 
          lang={lang} 
          onLanguageChange={setLang} 
          onLoginSuccess={handleLoginSuccess} 
        />
      )}

      {/* 3. Secure Work Workspace Lifecycle */}
      {viewState === 'WORKSPACE' && currentUser && (
        <div className="flex min-h-screen flex-col md:flex-row relative">
          
          {/* Mobile Top Navbar Header - print hidden */}
          <header className="bg-[#D51C29] text-white p-4 flex justify-between items-center md:hidden shrink-0 print:hidden shadow-md">
            <div 
              className="flex items-center gap-2 cursor-pointer hover:opacity-90 active:scale-95 transition-all"
              onClick={() => {
                setActiveModule('DASHBOARD');
                setMobileMenuOpen(false);
              }}
              title="Retour au Tableau de bord (Accueil)"
            >
              <span className="font-black text-xl tracking-tighter bg-white text-[#D51C29] w-7 h-7 rounded-full flex items-center justify-center">a</span>
              <span className="font-extrabold text-sm">{getTranslation('appName', lang)}</span>
            </div>
            
            <div className="flex items-center gap-3">
              {unreadNotifCount > 0 && (
                <span className="bg-white text-[#D51C29] text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                  {unreadNotifCount}
                </span>
              )}
              <button 
                id="mobile-menu-toggle"
                onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
                className="text-white hover:text-red-100 cursor-pointer"
              >
                {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
              </button>
            </div>
          </header>

          {/* Sidebar Left Navigation - print hidden */}
          <aside 
            id="sidebar-navigation"
            className={`bg-slate-900 text-slate-300 w-64 shrink-0 p-5 flex flex-col justify-between border-r border-slate-800 print:hidden md:flex ${
              mobileMenuOpen ? 'fixed inset-y-0 left-0 z-40' : 'hidden'
            } md:sticky md:h-screen md:top-0`}
          >
            <div className="space-y-6">
              {/* Airtel Logo Branding block */}
              <div 
                className="flex items-center gap-3 border-b border-slate-800 pb-4 cursor-pointer hover:bg-slate-800/40 p-1.5 -mx-1.5 rounded-xl transition-all"
                onClick={() => {
                  setActiveModule('DASHBOARD');
                  setMobileMenuOpen(false);
                }}
                title="Retour au Tableau de bord (Accueil)"
              >
                <div className="w-9 h-9 rounded-full bg-[#D51C29] flex items-center justify-center text-white font-black shadow-md shrink-0">
                  <span>airtel</span>
                </div>
                <div>
                  <h1 className="text-sm font-bold text-white uppercase tracking-wider">{getTranslation('appName', lang)}</h1>
                  <span className="text-[10px] font-mono text-gray-500 uppercase tracking-widest">Airtel Telecom</span>
                </div>
              </div>

              {/* User Identity Profile Card */}
              <div className="p-3 bg-slate-950/40 border border-slate-800/60 rounded-xl flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-full bg-red-600/15 border border-red-500/25 flex items-center justify-center text-red-500 text-xs font-bold font-mono">
                  {currentUser.fullName.substring(0, 2).toUpperCase()}
                </div>
                <div className="overflow-hidden">
                  <div className="text-xs font-bold text-white truncate">{currentUser.fullName}</div>
                  <span className="text-[9px] font-mono font-bold uppercase text-red-500 bg-red-500/10 px-1.5 py-0.2 rounded">
                    {currentUser.role}
                  </span>
                </div>
              </div>

              {/* Nav Routes list */}
              <nav className="space-y-1">
                {navModules.map((module) => {
                  const isNotification = module === 'NOTIFICATIONS';
                  const isActive = activeModule === module;

                  return (
                    <button
                      key={module}
                      id={`nav-item-${module}`}
                      onClick={() => {
                        setActiveModule(module);
                        setMobileMenuOpen(false);
                      }}
                      className={`w-full flex items-center justify-between p-2.5 text-xs font-bold rounded-xl transition-all text-left cursor-pointer ${
                        isActive 
                          ? 'bg-[#D51C29] text-white shadow-sm' 
                          : 'hover:bg-slate-800/50 hover:text-white'
                      }`}
                    >
                      <span className="flex items-center gap-2.5">
                        {renderNavIcon(module)}
                        {renderNavLabel(module)}
                      </span>
                      {isNotification && unreadNotifCount > 0 && (
                        <span className={`text-[10px] font-bold px-1.5 py-0.5 rounded-full ${isActive ? 'bg-white text-red-600' : 'bg-[#D51C29] text-white'}`}>
                          {unreadNotifCount}
                        </span>
                      )}
                    </button>
                  );
                })}
              </nav>
            </div>

            {/* Logout button in sidebar footer */}
            <div className="pt-4 border-t border-slate-800/80">
              <button
                id="logout-btn"
                onClick={handleLogout}
                className="w-full flex items-center gap-2.5 p-2.5 text-xs font-bold rounded-xl text-slate-400 hover:text-white hover:bg-slate-800/50 transition-all text-left cursor-pointer"
              >
                <LogOut size={16} />
                {getTranslation('menuLogout', lang)}
              </button>
            </div>
          </aside>

          {/* Sidebar Backdrop Overlay on Mobile */}
          {mobileMenuOpen && (
            <div 
              onClick={() => setMobileMenuOpen(false)}
              className="fixed inset-0 bg-black/50 z-30 md:hidden"
            />
          )}

          {/* Main workspace scrollable client area */}
          <main className="flex-1 p-4 sm:p-6 lg:p-8 overflow-y-auto max-w-7xl mx-auto w-full">
            
            {/* Suspended user or agency lock guard */}
            {currentUser.role === UserRole.PARTNER && partners.find(p => p.id === currentUser.partnerId)?.status === 'Suspended' ? (
              <div className="bg-red-50 border border-red-200 rounded-2xl p-6 text-center max-w-md mx-auto my-12 shadow-sm">
                <ShieldAlert className="text-red-600 mx-auto mb-2" size={32} />
                <h3 className="text-base font-extrabold text-red-900 uppercase tracking-wide">Accès Agence Suspendu</h3>
                <p className="text-xs text-red-700 leading-relaxed mt-1">
                  Votre agence partenaire a été suspendue par la direction de conformité d'Airtel. Toutes les opérations KYC et SIM Swap sont temporairement bloquées. Contactez votre Manager Central.
                </p>
                <button
                  onClick={handleLogout}
                  className="mt-4 px-4 py-2 bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold rounded-xl transition-all cursor-pointer"
                >
                  Fermer la session
                </button>
              </div>
            ) : (
              <div className="flex flex-col gap-4">
                {/* Home/Dashboard Link / Breadcrumbs */}
                {activeModule !== 'DASHBOARD' && (
                  <div className="flex items-center gap-2 text-xs font-medium text-slate-500 mb-2 print:hidden animate-fade-in">
                    <button 
                      onClick={() => setActiveModule('DASHBOARD')}
                      className="flex items-center gap-1.5 px-3 py-1.5 bg-white hover:bg-slate-100 text-slate-600 hover:text-[#D51C29] border border-slate-200/80 rounded-lg shadow-xs transition-all cursor-pointer font-bold"
                      title="Retour au Tableau de bord (Accueil)"
                    >
                      <LayoutDashboard size={14} className="text-slate-500" />
                      <span>{getTranslation('menuDashboard', lang)} (Accueil)</span>
                    </button>
                    <span className="text-slate-300">/</span>
                    <span className="font-semibold text-slate-800 uppercase tracking-wider text-[10px] bg-slate-200/60 text-slate-700 px-2.5 py-1 rounded-lg">
                      {renderNavLabel(activeModule)}
                    </span>
                  </div>
                )}

                {/* Active Routing Panels */}
                <div className="animate-fade-in" id="active-panel">
                {activeModule === 'DASHBOARD' && (
                  <Dashboard 
                    lang={lang} 
                    user={currentUser} 
                    kycRecords={kycRecords} 
                    swapRecords={swapRecords} 
                    onNavigate={setActiveModule}
                    notificationsCount={unreadNotifCount}
                  />
                )}

                {activeModule === 'KYC' && (
                  <KYCModule 
                    lang={lang} 
                    user={currentUser} 
                    records={kycRecords} 
                    onAddRecord={handleAddKycRecord}
                    autoApproval={autoApproval}
                  />
                )}

                {activeModule === 'SIM_SWAP' && (
                  <SIMSwapModule 
                    lang={lang} 
                    user={currentUser} 
                    kycRecords={kycRecords} 
                    swapRecords={swapRecords} 
                    onAddSwapRecord={handleAddSwapRecord}
                  />
                )}

                {activeModule === 'NOTIFICATIONS' && (
                  <NotificationsModule 
                    lang={lang} 
                    user={currentUser} 
                    notifications={notifications} 
                    onAddNotification={handleAddNotification}
                    onMarkAllRead={handleMarkAllRead}
                    onClearNotifications={handleClearNotifications}
                  />
                )}

                {activeModule === 'REPORTS' && (
                  <ReportsModule 
                    lang={lang} 
                    user={currentUser} 
                    kycRecords={kycRecords} 
                    swapRecords={swapRecords} 
                    partners={partners}
                  />
                )}

                {activeModule === 'HISTORY' && (
                  <HistoryLogsModule 
                    lang={lang} 
                    user={currentUser} 
                    logs={logs} 
                  />
                )}

                {activeModule === 'SETTINGS' && (
                  <SettingsModule 
                    lang={lang} 
                    onLanguageChange={setLang} 
                    user={currentUser} 
                    onUpdateUser={handleUpdateProfile}
                    partners={partners}
                    onAddPartner={handleAddPartner}
                    onTogglePartnerStatus={handleTogglePartnerStatus}
                    users={users}
                    onAddUser={handleAddUser}
                    forceOtp={forceOtp}
                    onToggleForceOtp={handleToggleForceOtp}
                    autoApproval={autoApproval}
                    onToggleAutoApproval={handleToggleAutoApproval}
                  />
                )}
              </div>
            </div>
          )}
          </main>
        </div>
      )}
    </div>
  );
}
