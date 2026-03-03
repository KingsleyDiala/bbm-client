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
    telephone_office: benefactor?.telephone_office ?? '',
    email: benefactor?.email || '',
    info: benefactor?.info || '',
    branch_ids: benefactor?.branches?.map((b: any) => b.id) || [],
    payment_method_ids: benefactor?.payment_methods?.map((pm: any) => pm.id) || [],
    company_registration: benefactor?.company_registration ?? null,
    contact_person: benefactor?.contact_person ?? null,
    vat_number: benefactor?.vat_number ?? null,
    send_monthly_statements: benefactor?.send_monthly_statements ?? false,
    statement_email: benefactor?.statement_email ?? null,
  };
}
