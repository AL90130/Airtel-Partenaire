/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export enum UserRole {
  MANAGER = "Manager",
  PARTNER = "Partenaire"
}

export interface User {
  id: string;
  username: string;
  fullName: string;
  email: string;
  role: UserRole;
  partnerId?: string; // Links to partner if partner role
  active: boolean;
  phone: string;
  region: string;
}

export interface Partner {
  id: string;
  name: string;
  code: string;
  managerName: string;
  region: string;
  phone: string;
  kycCount: number;
  simSwapCount: number;
  status: 'Active' | 'Suspended';
}

export interface GPSLocation {
  latitude: number;
  longitude: number;
  accuracy?: number;
  timestamp: string;
}

export interface KYCRecord {
  id: string;
  firstName: string;
  lastName: string;
  phone: string;
  dob: string;
  idType: 'CNI' | 'Passeport' | 'Permis' | 'Carte d\'identité';
  idNumber: string;
  address: string;
  photoUrl: string; // base64 or placeholder
  idFrontUrl: string; // base64 or placeholder
  idBackUrl: string; // base64 or placeholder
  signatureUrl: string; // base64
  gps: GPSLocation;
  partnerId: string;
  partnerName: string;
  createdAt: string;
  status: 'Approved' | 'Pending' | 'Rejected';
  rejectionReason?: string;
  validatedBy?: string;
  validatedAt?: string;
}

export interface SIMSwapRecord {
  id: string;
  clientPhone: string;
  clientName: string;
  clientIdNumber: string;
  oldSimNumber: string;
  newSimNumber: string;
  reason: 'Loss' | 'Theft' | 'Damaged' | 'Upgrade' | 'Perte' | 'Vol' | 'Détérioration' | 'Mise à niveau';
  status: 'Approved' | 'Pending' | 'Rejected';
  partnerId: string;
  partnerName: string;
  createdAt: string;
  gps: GPSLocation;
  validatedBy?: string;
  validatedAt?: string;
  rejectionReason?: string;
}

export interface Notification {
  id: string;
  title: string;
  message: string;
  sender: string;
  senderRole: UserRole;
  createdAt: string;
  read: boolean;
  type: 'alert' | 'info' | 'system' | 'validation';
}

export interface ActivityLog {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  details: string;
  createdAt: string;
  gps?: GPSLocation;
}
