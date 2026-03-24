'use client';

import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Textarea, Button, Switch, Title, ActionIcon } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
import { websiteApi, TWebsiteTestimonial } from '@/data/api/helper/fahrschule/website';

const testimonialSchema = z.object({
  name: z.string().min(1, 'Name ist erforderlich'),
  content: z.string().min(1, 'Inhalt ist erforderlich'),
  rating: z.number().int().min(1).max(5),
  course_name: z.string().optional().nullable(),
  is_active: z.boolean().optional(),
  sort_order: z.number().int().min(0).optional(),
});

type FormValues = z.infer<typeof testimonialSchema>;

interface TestimonialFormProps {
  testimonial?: TWebsiteTestimonial;
  language: string;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TestimonialForm({ testimonial, language, onClose, onSuccess }: TestimonialFormProps) {
  const isEditing = !!testimonial;

  const { register, handleSubmit, setValue, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(testimonialSchema),
    defaultValues: {
      name: testimonial?.name || '',
      content: testimonial?.content || '',
      rating: testimonial?.rating ?? 5,
      course_name: testimonial?.course_name || '',
      is_active: testimonial?.is_active ?? true,
      sort_order: testimonial?.sort_order ?? 0,
    },
  });

  const mutation = useMutation({
    mutationFn: (values: FormValues) => {
      if (isEditing) {
        return websiteApi.updateTestimonial(testimonial.id, { ...values, language });
      }
      return websiteApi.createTestimonial({ ...values, language });
    },
    onSuccess: (response) => {
      toast.success(response.data.message || (isEditing ? 'Bewertung aktualisiert' : 'Bewertung erstellt'));
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || 'Fehler beim Speichern');
    },
  });

  return (
    <div className="px-5 pb-8 pt-5">
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3">{isEditing ? 'Bewertung bearbeiten' : 'Bewertung erstellen'}</Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      <form onSubmit={handleSubmit((v) => mutation.mutate(v))} className="space-y-4">
        <Input
          label="Name"
          placeholder="Max Mustermann"
          {...register('name')}
          error={errors.name?.message}
        />

        <Textarea
          label="Bewertungstext"
          placeholder="Die Fahrausbildung war großartig..."
          rows={4}
          {...register('content')}
          error={errors.content?.message}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            label="Bewertung (1-5)"
            type="number"
            min={1}
            max={5}
            {...register('rating', { valueAsNumber: true })}
            error={errors.rating?.message}
          />
          <Input
            label="Kurs"
            placeholder="z.B. Klasse B"
            {...register('course_name')}
          />
        </div>

        <Input
          label="Reihenfolge"
          type="number"
          {...register('sort_order', { valueAsNumber: true })}
        />

        <Switch
          label="Aktiv"
          checked={watch('is_active')}
          onChange={(e) => setValue('is_active', (e.target as HTMLInputElement).checked)}
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>Abbrechen</Button>
          <Button type="submit" isLoading={mutation.isPending}>
            {isEditing ? 'Speichern' : 'Erstellen'}
          </Button>
        </div>
      </form>
    </div>
  );
}
