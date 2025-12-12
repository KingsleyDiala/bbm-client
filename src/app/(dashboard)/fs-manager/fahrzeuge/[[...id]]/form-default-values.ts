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

// Map API uppercase enum values to English keys for UI display
const mapStatusToEnglish = (status?: string): string => {
  if (!status) return 'active';
  const statusMap: Record<string, string> = {
    AKTIV: 'active',
    INAKTIV: 'inactive',
    IN_WARTUNG: 'inMaintenance',
    AUSSER_BETRIEB: 'outOfService',
    RESERVIERT: 'reserved',
    WARTE_AUF_GENEHMIGUNG: 'waitingForApproval',
    AUSSTEHENDE_WARTUNG: 'pendingMaintenance',
    BESCHAEDIGT: 'damaged',
    ARCHIVIERT: 'archived',
  };
  return statusMap[status.toUpperCase()] || status;
};

// Map English status keys back to uppercase enums for API
export const mapStatusToEnum = (status?: string): string => {
  if (!status) return 'AKTIV';
  const statusMap: Record<string, string> = {
    active: 'AKTIV',
    inactive: 'INAKTIV',
    inmaintenance: 'IN_WARTUNG',
    outofservice: 'AUSSER_BETRIEB',
    reserved: 'RESERVIERT',
    waitingforapproval: 'WARTE_AUF_GENEHMIGUNG',
    pendingmaintenance: 'AUSSTEHENDE_WARTUNG',
    damaged: 'BESCHAEDIGT',
    archived: 'ARCHIVIERT',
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
