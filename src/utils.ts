/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { User, UserRole, Partner, KYCRecord, SIMSwapRecord, Notification, ActivityLog, GPSLocation } from './types';

// African cities simulation range for authentic telecom telemetry
const AFRICAN_CITIES_GPS = [
  { city: "Kinshasa", lat: -4.4419, lng: 15.2663 },
  { city: "Lubumbashi", lat: -11.6873, lng: 27.5026 },
  { city: "Goma", lat: -1.6585, lng: 29.2185 },
  { city: "Kisangani", lat: 0.5153, lng: 25.1909 },
  { city: "Matadi", lat: -5.8164, lng: 13.4651 }
];

export function getRandomGPS(): GPSLocation {
  const city = AFRICAN_CITIES_GPS[Math.floor(Math.random() * AFRICAN_CITIES_GPS.length)];
  // Add minor variance
  const latVar = (Math.random() - 0.5) * 0.05;
  const lngVar = (Math.random() - 0.5) * 0.05;
  return {
    latitude: parseFloat((city.lat + latVar).toFixed(4)),
    longitude: parseFloat((city.lng + lngVar).toFixed(4)),
    accuracy: Math.floor(Math.random() * 15) + 3,
    timestamp: new Date().toISOString()
  };
}

export async function getCurrentGPS(): Promise<GPSLocation> {
  return new Promise((resolve) => {
    if ("geolocation" in navigator) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          resolve({
            latitude: parseFloat(pos.coords.latitude.toFixed(4)),
            longitude: parseFloat(pos.coords.longitude.toFixed(4)),
            accuracy: Math.round(pos.coords.accuracy),
            timestamp: new Date().toISOString()
          });
        },
        () => {
          // Fallback to simulation
          resolve(getRandomGPS());
        },
        { timeout: 5000 }
      );
    } else {
      resolve(getRandomGPS());
    }
  });
}

// Initial Mock Seed Data
const MOCK_PARTNERS: Partner[] = [
  { id: "P-101", name: "Kinshasa Telecom Express", code: "P101", managerName: "Amadou Diallo", region: "Kinshasa", phone: "+243 812 345 678", kycCount: 142, simSwapCount: 38, status: 'Active' },
  { id: "P-102", name: "Lubumbashi Digital Sol", code: "P102", managerName: "Jean-Pierre Kabila", region: "Katanga", phone: "+243 822 987 654", kycCount: 94, simSwapCount: 19, status: 'Active' },
  { id: "P-103", name: "Goma Connect Mobile", code: "P103", managerName: "Sarah Museveni", region: "Nord-Kivu", phone: "+243 813 111 222", kycCount: 61, simSwapCount: 12, status: 'Active' },
  { id: "P-104", name: "Matadi Sim Pro", code: "P104", managerName: "Patrice Ngolo", region: "Bas-Congo", phone: "+243 821 444 555", kycCount: 23, simSwapCount: 4, status: 'Suspended' }
];

const MOCK_USERS: User[] = [
  { id: "2323670", username: "alphagustave90@gmail.com", fullName: "ALPHA GUSTAVE", email: "alphagustave90@gmail.com", role: UserRole.MANAGER, active: true, phone: "+243 810 232 367", region: "National (Manager exécutive)" },
  { id: "U-002", username: "partner@airtel.com", fullName: "Moise Katumbi", email: "partner@airtel.com", role: UserRole.PARTNER, partnerId: "P-101", active: true, phone: "+243 812 345 678", region: "Kinshasa" },
  { id: "U-003", username: "p102@airtel.com", fullName: "Jean-Pierre Kabila", email: "p102@airtel.com", role: UserRole.PARTNER, partnerId: "P-102", active: true, phone: "+243 822 987 654", region: "Katanga" }
];

const MOCK_NOTIFICATIONS: Notification[] = [
  { id: "N-1", title: "Mise à jour de sécurité", message: "Tous les partenaires doivent vérifier que la signature électronique est bien capturée lors des KYC. Les dossiers sans signature seront automatiquement rejetés.", sender: "Yvan Mbaye", senderRole: UserRole.MANAGER, createdAt: new Date(Date.now() - 3600000 * 2).toISOString(), read: false, type: 'alert' },
  { id: "N-2", title: "Campagne SIM Swap active", message: "Le swap de carte SIM vers les puces 4G LTE Airtel est désormais gratuit pour tous les clients du réseau jusqu'à la fin du mois.", sender: "Yvan Mbaye", senderRole: UserRole.MANAGER, createdAt: new Date(Date.now() - 3600000 * 12).toISOString(), read: true, type: 'info' },
  { id: "N-3", title: "Rapport hebdomadaire disponible", message: "Le rapport général d'activité pour la semaine précédente a été consolidé. Vous pouvez le consulter dans l'onglet Rapports.", sender: "Système Airtel", senderRole: UserRole.MANAGER, createdAt: new Date(Date.now() - 3600000 * 24).toISOString(), read: true, type: 'system' }
];

const MOCK_KYC: KYCRecord[] = [
  {
    id: "K-2001",
    firstName: "Dieudonné",
    lastName: "Mutombo",
    phone: "0815551234",
    dob: "1988-05-14",
    idType: "CNI",
    idNumber: "12A-9832-B",
    address: "Avenue du Commerce, Gombe, Kinshasa",
    photoUrl: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?auto=format&fit=crop&q=80&w=300",
    idFrontUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=300",
    idBackUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=300",
    signatureUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='30'><path d='M10 20 Q 30 10 50 20 T 90 20' fill='none' stroke='black' stroke-width='2'/></svg>",
    gps: { latitude: -4.3214, longitude: 15.3012, timestamp: new Date(Date.now() - 86400000).toISOString() },
    partnerId: "P-101",
    partnerName: "Kinshasa Telecom Express",
    createdAt: new Date(Date.now() - 86400000).toISOString(),
    status: 'Approved',
    validatedBy: "Yvan Mbaye",
    validatedAt: new Date(Date.now() - 86400000 + 3600000).toISOString()
  },
  {
    id: "K-2002",
    firstName: "Chantal",
    lastName: "Mwamba",
    phone: "0824449876",
    dob: "1994-11-23",
    idType: "Passeport",
    idNumber: "PAS-99231",
    address: "Q/Katindo, Avenue de la Paix, Goma",
    photoUrl: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?auto=format&fit=crop&q=80&w=300",
    idFrontUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=300",
    idBackUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=300",
    signatureUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='30'><path d='M5 15 C 20 5 40 25 60 15 S 80 5 95 20' fill='none' stroke='black' stroke-width='2'/></svg>",
    gps: { latitude: -1.6582, longitude: 29.2192, timestamp: new Date(Date.now() - 86400000 * 2).toISOString() },
    partnerId: "P-103",
    partnerName: "Goma Connect Mobile",
    createdAt: new Date(Date.now() - 86400000 * 2).toISOString(),
    status: 'Approved',
    validatedBy: "Yvan Mbaye",
    validatedAt: new Date(Date.now() - 86400000 * 2 + 7200000).toISOString()
  },
  {
    id: "K-2003",
    firstName: "Félix",
    lastName: "Tshisekedi",
    phone: "0811112222",
    dob: "1975-01-01",
    idType: "Carte d'identité",
    idNumber: "CNI-44921",
    address: "Palais de la Nation, Kinshasa",
    photoUrl: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?auto=format&fit=crop&q=80&w=300",
    idFrontUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=300",
    idBackUrl: "https://images.unsplash.com/photo-1554774853-aae0a22c8aa4?auto=format&fit=crop&q=80&w=300",
    signatureUrl: "data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='100' height='30'><path d='M15 15 L 45 5 L 75 25 L 95 15' fill='none' stroke='black' stroke-width='2'/></svg>",
    gps: { latitude: -4.4419, longitude: 15.2663, timestamp: new Date().toISOString() },
    partnerId: "P-101",
    partnerName: "Kinshasa Telecom Express",
    createdAt: new Date().toISOString(),
    status: 'Pending'
  }
];

const MOCK_SWAPS: SIMSwapRecord[] = [
  {
    id: "S-5001",
    clientPhone: "0815551234",
    clientName: "Dieudonné Mutombo",
    clientIdNumber: "12A-9832-B",
    oldSimNumber: "892430111222333444",
    newSimNumber: "892430999888777666",
    reason: "Theft",
    status: "Approved",
    partnerId: "P-101",
    partnerName: "Kinshasa Telecom Express",
    createdAt: new Date(Date.now() - 3600000 * 5).toISOString(),
    gps: { latitude: -4.3225, longitude: 15.3019, timestamp: new Date(Date.now() - 3600000 * 5).toISOString() },
    validatedBy: "Yvan Mbaye",
    validatedAt: new Date(Date.now() - 3600000 * 4.5).toISOString()
  },
  {
    id: "S-5002",
    clientPhone: "0824449876",
    clientName: "Chantal Mwamba",
    clientIdNumber: "PAS-99231",
    oldSimNumber: "892430111222444555",
    newSimNumber: "892430888777666555",
    reason: "Damaged",
    status: "Pending",
    partnerId: "P-103",
    partnerName: "Goma Connect Mobile",
    createdAt: new Date().toISOString(),
    gps: { latitude: -1.6585, longitude: 29.2185, timestamp: new Date().toISOString() }
  }
];

const MOCK_LOGS: ActivityLog[] = [
  { id: "L-1", userId: "U-001", userName: "Yvan Mbaye", userRole: UserRole.MANAGER, action: "Connexion", details: "Connexion réussie au portail Manager.", createdAt: new Date(Date.now() - 3600000 * 4).toISOString() },
  { id: "L-2", userId: "U-002", userName: "Moise Katumbi", userRole: UserRole.PARTNER, action: "Connexion", details: "Connexion réussie depuis le terminal Kinshasa Express.", createdAt: new Date(Date.now() - 3600000 * 3).toISOString() },
  { id: "L-3", userId: "U-002", userName: "Moise Katumbi", userRole: UserRole.PARTNER, action: "KYC Airtel", details: "Création dossier KYC pour Félix Tshisekedi (0811112222).", createdAt: new Date().toISOString(), gps: { latitude: -4.4419, longitude: 15.2663, timestamp: new Date().toISOString() } }
];

// Local Storage Core Service
export function getLocalData<T>(key: string, defaultData: T): T {
  try {
    const data = localStorage.getItem(`airtel_p_${key}`);
    return data ? JSON.parse(data) : defaultData;
  } catch (err) {
    console.error("Localstorage read error:", err);
    return defaultData;
  }
}

export function setLocalData<T>(key: string, value: T): void {
  try {
    localStorage.setItem(`airtel_p_${key}`, JSON.stringify(value));
  } catch (err) {
    console.error("Localstorage write error:", err);
  }
}

export interface AppDatabase {
  users: User[];
  partners: Partner[];
  kyc: KYCRecord[];
  swaps: SIMSwapRecord[];
  notifications: Notification[];
  logs: ActivityLog[];
  settings: {
    forceOtp: boolean;
    autoApproval: boolean;
  };
}

export function getDatabase(): AppDatabase {
  return {
    users: getLocalData<User[]>('users', MOCK_USERS),
    partners: getLocalData<Partner[]>('partners', MOCK_PARTNERS),
    kyc: getLocalData<KYCRecord[]>('kyc', MOCK_KYC),
    swaps: getLocalData<SIMSwapRecord[]>('swaps', MOCK_SWAPS),
    notifications: getLocalData<Notification[]>('notifications', MOCK_NOTIFICATIONS),
    logs: getLocalData<ActivityLog[]>('logs', MOCK_LOGS),
    settings: getLocalData('settings', { forceOtp: false, autoApproval: true })
  };
}

export function saveDatabase(db: AppDatabase): void {
  setLocalData('users', db.users);
  setLocalData('partners', db.partners);
  setLocalData('kyc', db.kyc);
  setLocalData('swaps', db.swaps);
  setLocalData('notifications', db.notifications);
  setLocalData('logs', db.logs);
  setLocalData('settings', db.settings);
}

export function logActivity(userId: string, userName: string, role: UserRole, action: string, details: string, gps?: GPSLocation) {
  const db = getDatabase();
  const newLog: ActivityLog = {
    id: `L-${Date.now()}`,
    userId,
    userName,
    userRole: role,
    action,
    details,
    createdAt: new Date().toISOString(),
    gps
  };
  db.logs.unshift(newLog);
  saveDatabase(db);
}

// PDF and Excel Export Helpers for high fidelity
export function exportToCSV(data: any[], fileName: string) {
  if (data.length === 0) return;

  const headers = Object.keys(data[0]).join(';');
  const rows = data.map(row => 
    Object.values(row).map(val => {
      if (typeof val === 'object') return JSON.stringify(val).replace(/;/g, ',');
      return String(val).replace(/;/g, ',').replace(/\n/g, ' ');
    }).join(';')
  );

  const csvContent = "data:text/csv;charset=utf-8,\uFEFF" + [headers, ...rows].join('\n');
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${fileName}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

export function triggerPrintReport() {
  window.print();
}
