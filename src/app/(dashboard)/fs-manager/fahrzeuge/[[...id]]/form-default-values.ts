import type { Vehicle } from '@/data/api/helper/fahrschule/vehicle';

export function VehicleDefaultValues(
  vehicle?: Vehicle | null | undefined
): any {
  return {
    name: vehicle?.name || '',
    status: vehicle?.status || 'Aktiv',
    classes: vehicle?.classes?.map((item: any) => item.id) || [],
    license_plate: vehicle?.license_plate || '',
    driving_instructors:
      vehicle?.driving_instructors?.map((item: any) => item.id) || [],
    chassis_no: vehicle?.chassis_no || '',
    transmission: vehicle?.transmission || '',
  };
}
