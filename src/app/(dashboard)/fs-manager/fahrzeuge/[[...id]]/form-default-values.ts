import type { TVehicle } from '@/data/api/helper/fahrschule/vehicle';

// Map German transmission values to English for UI display
const mapTransmissionToEnglish = (transmission?: string): string => {
  if (!transmission) return '';
  const lowerTransmission = transmission.toLowerCase();
  if (lowerTransmission === 'schaltung' || lowerTransmission === 'manual') {
    return 'manual';
  }
  if (lowerTransmission === 'automatik' || lowerTransmission === 'automatic') {
    return 'automatic';
  }
  return transmission;
};

// Map English transmission values back to German for API
export const mapTransmissionToGerman = (transmission?: string): string => {
  if (!transmission) return '';
  const lowerTransmission = transmission.toLowerCase();
  if (lowerTransmission === 'manual' || lowerTransmission === 'schaltung') {
    return 'Schaltung';
  }
  if (lowerTransmission === 'automatic' || lowerTransmission === 'automatik') {
    return 'Automatik';
  }
  return transmission;
};

// Map German status values to English for UI display
const mapStatusToEnglish = (status?: string): string => {
  if (!status) return 'active';
  const statusMap: Record<string, string> = {
    aktiv: 'active',
    inaktiv: 'inactive',
    'in wartung': 'inMaintenance',
    'außer betrieb': 'outOfService',
    reserviert: 'reserved',
    'warte auf genehmigung': 'waitingForApproval',
    'ausstehende wartung': 'pendingMaintenance',
    beschädigt: 'damaged',
    archiviert: 'archived',
  };
  return statusMap[status.toLowerCase()] || status;
};

// Map English status values back to German for API
export const mapStatusToGerman = (status?: string): string => {
  if (!status) return 'Aktiv';
  const statusMap: Record<string, string> = {
    active: 'Aktiv',
    inactive: 'Inaktiv',
    inmaintenance: 'In Wartung',
    outofservice: 'Außer Betrieb',
    reserved: 'Reserviert',
    waitingforapproval: 'Warte auf Genehmigung',
    pendingmaintenance: 'Ausstehende Wartung',
    damaged: 'Beschädigt',
    archived: 'Archiviert',
  };
  return statusMap[status.toLowerCase()] || status;
};

export function VehicleDefaultValues(
  vehicle?: TVehicle | null | undefined
): any {
  return {
    name: vehicle?.name || '',
    status: mapStatusToEnglish(vehicle?.status),
    classes: vehicle?.classes?.map((item: any) => item.id) || [],
    license_plate: vehicle?.license_plate || '',
    driving_instructors:
      vehicle?.driving_instructors?.map((item: any) => item.id) || [],
    chassis_no: vehicle?.chassis_no || '',
    transmission: mapTransmissionToEnglish(vehicle?.transmission),
    current_millage: vehicle?.current_millage || '',
    brand: vehicle?.brand || '',
    model: vehicle?.model || '',
    vehicle_type: vehicle?.vehicle_type || '',
    year: vehicle?.year || '',
    color: vehicle?.color || '',
    vin: vehicle?.vin || '',
    fuel_type: vehicle?.fuel_type || '',
    seats: vehicle?.seats?.toString() || '',
    registration_date: vehicle?.registration_date || '',
    next_inspection_date: vehicle?.next_inspection_date || '',
    purchase_date: vehicle?.purchase_date || '',
    purchase_price: vehicle?.purchase_price || '',
    insurance_expiry: vehicle?.insurance_expiry || '',
    maintenance_notes: vehicle?.maintenance_notes || '',
  };
}
