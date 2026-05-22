import { useEffect } from "react";

const CONTACTS_KEY = "sg_offline_contacts";
const LOCATION_KEY = "sg_offline_location";

export interface CachedContact {
  id: number;
  name: string;
  phone: string;
  relation: string;
  isPrimary: boolean;
}

export interface CachedLocation {
  latitude: number;
  longitude: number;
  timestamp: number;
}

export function saveContactsOffline(contacts: CachedContact[]) {
  try {
    localStorage.setItem(CONTACTS_KEY, JSON.stringify(contacts));
  } catch {}
}

export function getOfflineContacts(): CachedContact[] {
  try {
    const raw = localStorage.getItem(CONTACTS_KEY);
    return raw ? (JSON.parse(raw) as CachedContact[]) : [];
  } catch {
    return [];
  }
}

export function saveLocationOffline(loc: CachedLocation) {
  try {
    localStorage.setItem(LOCATION_KEY, JSON.stringify(loc));
  } catch {}
}

export function getOfflineLocation(): CachedLocation | null {
  try {
    const raw = localStorage.getItem(LOCATION_KEY);
    return raw ? (JSON.parse(raw) as CachedLocation) : null;
  } catch {
    return null;
  }
}

export function useRegisterSW() {
  useEffect(() => {
    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .catch(() => {});
    }
  }, []);
}
