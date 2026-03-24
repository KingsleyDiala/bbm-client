'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Textarea, Button, Switch } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
import { ActionIcon } from 'rizzui';
import { websiteApi, TWebsiteFaq } from '@/data/api/helper/fahrschule/website';
import { Title } from 'rizzui';
import { SelectDropdown } from '@/components/ui/select-dropdown';

const faqSchema = z.object({
  category: z.string().min(1, 'Kategorie ist erforderlich'),
  question: z.string().min(1, 'Frage ist erforderlich'),
  answer: z.string().min(1, 'Antwort ist erforderlich'),
  sort_order: z.number().int().min(0).optional(),
  is_active: z.boolean().optional(),
});

type FaqFormValues = z.infer<typeof faqSchema>;

const FAQ_CATEGORIES = [
  { name: 'Allgemein', value: 'general' },
  { name: 'Anmeldung', value: 'registration' },
  { name: 'Preise', value: 'pricing' },
  { name: 'Theorie', value: 'theory' },
  { name: 'Praxis', value: 'practical' },
];

interface FaqFormProps {
  faq?: TWebsiteFaq;
  language: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function FaqForm({ faq, language, onClose, onSuccess }: FaqFormProps) {
  const isEditing = !!faq;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm<FaqFormValues>({
    resolver: zodResolver(faqSchema),
    defaultValues: {
      category: faq?.category || 'general',
      question: faq?.question || '',
      answer: faq?.answer || '',
      sort_order: faq?.sort_order ?? 0,
      is_active: faq?.is_active ?? true,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FaqFormValues) => {
      if (isEditing) {
        return websiteApi.updateFaq(faq.id, { ...values, language });
      }
      return websiteApi.createFaq({ ...values, language });
    },
    onSuccess: (response) => {
      toast.success(response.data.message || (isEditing ? 'FAQ aktualisiert' : 'FAQ erstellt'));
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Fehler beim Speichern');
    },
  });

  const onSubmit = (values: FaqFormValues) => {
    mutation.mutate(values);
  };

  return (
    <div className="px-5 pb-8 pt-5">
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3">{isEditing ? 'FAQ bearbeiten' : 'FAQ erstellen'}</Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
        <SelectDropdown
          name="category"
          label="Kategorie"
          options={FAQ_CATEGORIES}
          value={watch('category')}
          onChange={(value: string) => setValue('category', value)}
          error={errors.category?.message}
        />

        <Input
          label="Frage"
          placeholder="z.B. Wie lange dauert die Fahrausbildung?"
          {...register('question')}
          error={errors.question?.message}
        />

        <Textarea
          label="Antwort"
          placeholder="Die Antwort auf die Frage..."
          rows={5}
          {...register('answer')}
          error={errors.answer?.message}
        />

        <Input
          label="Reihenfolge"
          type="number"
          {...register('sort_order', { valueAsNumber: true })}
          error={errors.sort_order?.message}
        />

        <Switch
          label="Aktiv"
          checked={watch('is_active')}
          onChange={(e) => setValue('is_active', (e.target as HTMLInputElement).checked)}
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            Abbrechen
          </Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {isEditing ? 'Speichern' : 'Erstellen'}
          </Button>
        </div>
      </form>
    </div>
  );
}
