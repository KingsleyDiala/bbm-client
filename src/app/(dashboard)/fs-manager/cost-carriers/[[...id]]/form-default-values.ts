import type { TBenefactor } from '@/data/api/helper/fahrschule/benefactor';

export function BenefactorDefaultValues(
  benefactor?: TBenefactor | null | undefined
) {
  return {
    name: benefactor?.name || '',
    address: benefactor?.address || '',
    additional_address: benefactor?.additional_address || null,
    city: benefactor?.city || '',
    postcode: benefactor?.postcode || '',
    telephone: benefactor?.telephone || '',
    telephone_office: benefactor?.telephone_office || '',
    email: benefactor?.email || '',
    info: benefactor?.info || '',
    branch_id: benefactor?.branch?.id || '',
    balance: benefactor?.balance || 0,
    payment_method_id: benefactor?.payment_method?.id || '',
    students: benefactor?.students || [],
    payment_methods: benefactor?.payment_method || null,
  };
}
