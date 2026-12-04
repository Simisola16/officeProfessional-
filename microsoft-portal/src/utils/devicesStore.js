// Shared localStorage-backed store for Microsoft 365 Devices & Windows Autopilot

const ACTIVE_DEVICES_KEY = 'ms_admin_active_devices_v1';
const AUTOPILOT_DEVICES_KEY = 'ms_admin_autopilot_devices_v1';
const AUTOPILOT_PROFILES_KEY = 'ms_admin_autopilot_profiles_v1';

export const INITIAL_ACTIVE_DEVICES = [
  {
    id: 'dev-1',
    name: 'HFF-LT-MUHAYAD01',
    owner: 'muhayad ola',
    ownerUpn: 'muhayad@halalfood2021.onmicrosoft.com',
    os: 'Windows',
    osVersion: 'Windows 11 Pro 24H2 (26100.2454)',
    compliance: 'Compliant',
    managedBy: 'Microsoft Intune',
    joinType: 'Microsoft Entra joined',
    serialNumber: 'PF4H8K2M',
    manufacturer: 'Lenovo',
    model: 'ThinkPad X1 Carbon Gen 11',
    lastCheckIn: '2 December 2026, 2:14 PM',
  },
  {
    id: 'dev-2',
    name: 'HFF-LT-AUDIT02',
    owner: 'Akbar Khan',
    ownerUpn: 'akbar@halalfood2021.onmicrosoft.com',
    os: 'Windows',
    osVersion: 'Windows 11 Pro 24H2 (26100.2454)',
    compliance: 'Compliant',
    managedBy: 'Microsoft Intune',
    joinType: 'Microsoft Entra joined',
    serialNumber: '5CD3219QRT',
    manufacturer: 'HP',
    model: 'EliteBook 840 G10',
    lastCheckIn: '2 December 2026, 1:48 PM',
  },
  {
    id: 'dev-3',
    name: 'HFF-LT-CERT04',
    owner: 'Shirina Patel',
    ownerUpn: 'shirina@halalfood2021.onmicrosoft.com',
    os: 'Windows',
    osVersion: 'Windows 11 Pro 23H2 (22631.4317)',
    compliance: 'Compliant',
    managedBy: 'Microsoft Intune',
    joinType: 'Microsoft Entra joined',
    serialNumber: 'J92KL73',
    manufacturer: 'Dell Inc.',
    model: 'Latitude 7440',
    lastCheckIn: '2 December 2026, 11:20 AM',
  },
  {
    id: 'dev-4',
    name: 'HFF-MAC-MEDIA01',
    owner: 'Enas Al-Mansoor',
    ownerUpn: 'enas@halalfood2021.onmicrosoft.com',
    os: 'macOS',
    osVersion: 'macOS 15.1.1',
    compliance: 'Compliant',
    managedBy: 'Microsoft Intune',
    joinType: 'Microsoft Entra registered',
    serialNumber: 'C02YM4QBLVDL',
    manufacturer: 'Apple',
    model: 'MacBook Pro 14-inch (M3)',
    lastCheckIn: '1 December 2026, 5:42 PM',
  },
  {
    id: 'dev-5',
    name: 'HFF-IPH-FIELD09',
    owner: 'Haris Ahmed',
    ownerUpn: 'haris@halalfood2021.onmicrosoft.com',
    os: 'iOS',
    osVersion: 'iOS 18.1',
    compliance: 'Compliant',
    managedBy: 'Microsoft Intune',
    joinType: 'Microsoft Entra registered',
    serialNumber: 'F2LZN84NP7',
    manufacturer: 'Apple',
    model: 'iPhone 15 Pro',
    lastCheckIn: '2 December 2026, 9:05 AM',
  },
  {
    id: 'dev-6',
    name: 'HFF-LT-LEGACY07',
    owner: 'Rashid Ali',
    ownerUpn: 'rashid@halalfood2021.onmicrosoft.com',
    os: 'Windows',
    osVersion: 'Windows 10 Pro 22H2 (19045.4894)',
    compliance: 'Noncompliant',
    managedBy: 'Microsoft Intune',
    joinType: 'Microsoft Entra joined',
    serialNumber: '8CG1194WPL',
    manufacturer: 'HP',
    model: 'ProBook 450 G8',
    lastCheckIn: '29 November 2026, 4:10 PM',
  },
  {
    id: 'dev-7',
    name: 'HFF-AND-INSP03',
    owner: 'Muzamil Hussain',
    ownerUpn: 'muzamil@halalfood2021.onmicrosoft.com',
    os: 'Android',
    osVersion: 'Android 14',
    compliance: 'Compliant',
    managedBy: 'Microsoft Intune',
    joinType: 'Microsoft Entra registered',
    serialNumber: 'R58T41K9W2N',
    manufacturer: 'Samsung',
    model: 'Galaxy S24',
    lastCheckIn: '2 December 2026, 8:50 AM',
  },
];

export const INITIAL_AUTOPILOT_DEVICES = [
  {
    id: 'ap-1',
    serialNumber: 'PF4H8K2M',
    manufacturer: 'Lenovo',
    model: 'ThinkPad X1 Carbon Gen 11',
    groupTag: 'Corporate-Standard',
    profileStatus: 'Assigned',
    deploymentProfile: 'HFF Corporate Standard Autopilot',
    assignedUser: 'muhayad@halalfood2021.onmicrosoft.com',
    purchaseOrder: 'PO-2026-0142',
  },
  {
    id: 'ap-2',
    serialNumber: '5CD3219QRT',
    manufacturer: 'HP',
    model: 'EliteBook 840 G10',
    groupTag: 'Audit-Field',
    profileStatus: 'Assigned',
    deploymentProfile: 'HFF Corporate Standard Autopilot',
    assignedUser: 'akbar@halalfood2021.onmicrosoft.com',
    purchaseOrder: 'PO-2026-0142',
  },
  {
    id: 'ap-3',
    serialNumber: 'J92KL73',
    manufacturer: 'Dell Inc.',
    model: 'Latitude 7440',
    groupTag: 'Certification-Team',
    profileStatus: 'Assigned',
    deploymentProfile: 'HFF Corporate Standard Autopilot',
    assignedUser: 'shirina@halalfood2021.onmicrosoft.com',
    purchaseOrder: 'PO-2026-0188',
  },
  {
    id: 'ap-4',
    serialNumber: 'PF5R9M1X',
    manufacturer: 'Lenovo',
    model: 'ThinkPad T14 Gen 5',
    groupTag: 'Kiosk-Reception',
    profileStatus: 'Not assigned',
    deploymentProfile: 'Unassigned',
    assignedUser: 'Unassigned',
    purchaseOrder: 'PO-2026-0211',
  },
];

export const INITIAL_AUTOPILOT_PROFILES = [
  {
    id: 'prof-1',
    name: 'HFF Corporate Standard Autopilot',
    description: 'User-driven Microsoft Entra joined deployment profile for Halal Food Foundation laptops.',
    deploymentMode: 'User-Driven',
    joinType: 'Microsoft Entra joined',
    userAccountType: 'Standard',
    hidePrivacySettings: 'Yes',
    hideEula: 'Yes',
    assignedDevices: 3,
    lastModified: '18 November 2026',
  },
  {
    id: 'prof-2',
    name: 'HFF Shared Kiosk Profile',
    description: 'Self-deploying profile for reception and shared inspection terminal devices.',
    deploymentMode: 'Self-Deploying (Preview)',
    joinType: 'Microsoft Entra joined',
    userAccountType: 'Standard',
    hidePrivacySettings: 'Yes',
    hideEula: 'Yes',
    assignedDevices: 0,
    lastModified: '4 November 2026',
  },
];

function safeRead(key, fallback) {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : fallback;
  } catch {
    return fallback;
  }
}

function safeWrite(key, value) {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadActiveDevices() {
  return safeRead(ACTIVE_DEVICES_KEY, INITIAL_ACTIVE_DEVICES);
}

export function saveActiveDevices(list) {
  safeWrite(ACTIVE_DEVICES_KEY, list);
}

export function loadAutopilotDevices() {
  return safeRead(AUTOPILOT_DEVICES_KEY, INITIAL_AUTOPILOT_DEVICES);
}

export function saveAutopilotDevices(list) {
  safeWrite(AUTOPILOT_DEVICES_KEY, list);
}

export function loadAutopilotProfiles() {
  return safeRead(AUTOPILOT_PROFILES_KEY, INITIAL_AUTOPILOT_PROFILES);
}

export function saveAutopilotProfiles(list) {
  safeWrite(AUTOPILOT_PROFILES_KEY, list);
}

export function formatDeviceNow() {
  const now = new Date();
  const d = now.toLocaleDateString('en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const t = now.toLocaleTimeString('en-US', {
    hour: 'numeric',
    minute: '2-digit',
  });
  return `${d}, ${t}`;
}

export function createDeviceRecord({ name, owner, os, model, serialNumber }) {
  const cleanOwner = (owner || 'muhayad ola').trim();
  const alias = cleanOwner.toLowerCase().replace(/[^a-z0-9]/g, '') || 'admin';
  const osVersionMap = {
    Windows: 'Windows 11 Pro 24H2 (26100.2454)',
    macOS: 'macOS 15.1.1',
    iOS: 'iOS 18.1',
    Android: 'Android 14',
  };
  return {
    id: `dev-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: name.trim().toUpperCase(),
    owner: cleanOwner,
    ownerUpn: `${alias}@halalfood2021.onmicrosoft.com`,
    os: os || 'Windows',
    osVersion: osVersionMap[os] || osVersionMap.Windows,
    compliance: 'Compliant',
    managedBy: 'Microsoft Intune',
    joinType: os === 'Windows' ? 'Microsoft Entra joined' : 'Microsoft Entra registered',
    serialNumber: (serialNumber || `SN${Math.floor(10000000 + Math.random() * 89999999)}`).trim().toUpperCase(),
    manufacturer: os === 'macOS' || os === 'iOS' ? 'Apple' : os === 'Android' ? 'Samsung' : 'Lenovo',
    model: model?.trim() || (os === 'Windows' ? 'ThinkPad X1 Carbon' : `${os} Corporate Device`),
    lastCheckIn: formatDeviceNow(),
  };
}

export function createAutopilotDeviceRecord({ serialNumber, manufacturer, model, groupTag, deploymentProfile, assignedUser }) {
  const assigned = deploymentProfile && deploymentProfile !== 'Unassigned';
  return {
    id: `ap-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    serialNumber: serialNumber.trim().toUpperCase(),
    manufacturer: manufacturer?.trim() || 'Lenovo',
    model: model?.trim() || 'ThinkPad T14 Gen 5',
    groupTag: groupTag?.trim() || 'Corporate-Standard',
    profileStatus: assigned ? 'Assigned' : 'Not assigned',
    deploymentProfile: assigned ? deploymentProfile : 'Unassigned',
    assignedUser: assignedUser?.trim() || 'Unassigned',
    purchaseOrder: `PO-2026-${Math.floor(1000 + Math.random() * 8999)}`,
  };
}

export function createAutopilotProfileRecord({ name, description, deploymentMode, userAccountType }) {
  return {
    id: `prof-${Date.now()}-${Math.floor(Math.random() * 1000)}`,
    name: name.trim(),
    description: description?.trim() || 'Windows Autopilot deployment profile.',
    deploymentMode: deploymentMode || 'User-Driven',
    joinType: 'Microsoft Entra joined',
    userAccountType: userAccountType || 'Standard',
    hidePrivacySettings: 'Yes',
    hideEula: 'Yes',
    assignedDevices: 0,
    lastModified: new Date().toLocaleDateString('en-GB', {
      day: 'numeric',
      month: 'long',
      year: 'numeric',
    }),
  };
}
