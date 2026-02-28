import type { TVehicle } from '@/data/api/helper/fahrschule/vehicle';

// Transmission mapping constants (handles both German and English inputs)
const TRANSMISSION_TO_ENGLISH: Record<string, string> = {
  schaltung: 'manual',
  manual: 'manual',
  automatik: 'automatic',
  automatic: 'automatic',
};

const TRANSMISSION_TO_GERMAN: Record<string, string> = {
  manual: 'Schaltung',
  schaltung: 'Schaltung',
  automatic: 'Automatik',
  automatik: 'Automatik',
};

// Map German transmission values to English for UI display
const mapTransmissionToEnglish = (transmission?: string): string => {
  if (!transmission) return '';
  return TRANSMISSION_TO_ENGLISH[transmission.toLowerCase()] || transmission;
};

// Map English transmission values back to German for API
export const mapTransmissionToGerman = (transmission?: string): string => {
  if (!transmission) return '';
  return TRANSMISSION_TO_GERMAN[transmission.toLowerCase()] || transmission;
};

// Map API uppercase enum values to English keys for UI display
const mapStatusToEnglish = (status?: string): string => {
  if (!status) return 'active';
  const statusMap: Record<string, string> = {
    ACTIVE: 'active',
    INACTIVE: 'inactive',
    IN_MAINTENANCE: 'inMaintenance',
    OUT_OF_SERVICE: 'outOfService',
    RESERVED: 'reserved',
    AWAITING_APPROVAL: 'waitingForApproval',
    PENDING_MAINTENANCE: 'pendingMaintenance',
    DAMAGED: 'damaged',
    ARCHIVED: 'archived',
  };
  return statusMap[status.toUpperCase()] || status;
};

// Map English status keys back to uppercase enums for API
export const mapStatusToEnum = (status?: string): string => {
  if (!status) return 'ACTIVE';
  const statusMap: Record<string, string> = {
    active: 'ACTIVE',
    inactive: 'INACTIVE',
    inmaintenance: 'IN_MAINTENANCE',
    outofservice: 'OUT_OF_SERVICE',
    reserved: 'RESERVED',
    waitingforapproval: 'AWAITING_APPROVAL',
    pendingmaintenance: 'PENDING_MAINTENANCE',
    damaged: 'DAMAGED',
    archived: 'ARCHIVED',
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
    branches: vehicle?.branches?.map((item: any) => item.id) || [],
  };
}
