export type RouteKey =
  | 'dashboard'
  | 'recognition'
  | 'vehicles'
  | 'access-control'
  | 'history'
  | 'visitors'
  | 'stats'
  | 'settings'
  | 'users'
  | 'login';

export type AccessStatus = 'autorise' | 'refuse' | 'verification';
export type VehicleType = 'berline' | 'suv' | 'utilitaire' | 'moto';
export type PassageDirection = 'entree' | 'sortie';
export type OperatingMode = 'parking' | 'entreprise';
export type UserRole =
  | 'Administrateur'
  | 'Agent de sécurité'
  | 'Responsable de structure';

export interface Vehicle {
  id: string;
  plate: string;
  brand: string;
  model: string;
  type: VehicleType;
  color: string;
  owner: string;
  department?: string;
  structure?: string;
  status: AccessStatus;
  active?: boolean;
  createdAt: string;
}

export interface PassageRecord {
  id: string;
  date: string; // DD/MM/YYYY
  isoDate: string; // YYYY-MM-DD
  time: string; // HH:MM:SS
  plate: string;
  vehicleLabel: string;
  site: string;
  structure?: string;
  camera: string;
  direction: PassageDirection;
  status: AccessStatus;
  confidence: number;
  validatedBy?: string;
  imageRef?: string;
}

export interface Visitor {
  id: string;
  fullName: string;
  plate: string;
  reason: string;
  department: string;
  startDate: string; // YYYY-MM-DDTHH:mm
  endDate: string; // YYYY-MM-DDTHH:mm
  status: 'actif' | 'expire';
}

export interface AppUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: 'actif' | 'inactif';
}

export interface NotificationItem {
  id: string;
  type: 'warning' | 'error' | 'ai';
  title: string;
  description: string;
  read: boolean;
  timestamp: string;
}

export interface AppSettings {
  organizationName: string;
  primarySite: string;
  mode: OperatingMode;
  confidenceThreshold: number;
  autoOpenAboveThreshold: boolean;
  manualVerifyOnDirtyPlate: boolean;
  alertOnRefused: boolean;
  dailyEmailReport: boolean;
  retentionDays: 30 | 90 | 365;
  parkingCapacity: number;
}

export interface RecognitionEntry {
  id: string;
  timestamp: string;
  rawText?: string;
  plate: string;
  confidence: number;
  vehicleType: string;
  status: AccessStatus;
  owner: string;
  camera: string;
  notes?: string;
  processingTimeMs?: number;
  imageUrl: string;
  boundingBox?: {
    ymin: number;
    xmin: number;
    ymax: number;
    xmax: number;
  };
}
