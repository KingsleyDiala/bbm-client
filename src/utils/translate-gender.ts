type TranslationFn = (key: string) => string;

export function translateGender(value: string | null | undefined, t: TranslationFn): string {
  if (!value) return '-';
  const genderMap: Record<string, string> = {
    männlich: t('forms.labels.genderValues.male') || 'männlich',
    male: t('forms.labels.genderValues.male') || 'male',
    weiblich: t('forms.labels.genderValues.female') || 'weiblich',
    female: t('forms.labels.genderValues.female') || 'female',
    divers: t('forms.labels.genderValues.diverse') || 'divers',
    diverse: t('forms.labels.genderValues.diverse') || 'diverse',
  };
  return genderMap[value.toLowerCase()] || value;
}
