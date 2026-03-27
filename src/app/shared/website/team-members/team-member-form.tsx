'use client';

import { useMemo } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useMutation } from '@tanstack/react-query';
import toast from 'react-hot-toast';
import { Input, Textarea, Button, Switch, Title, ActionIcon } from 'rizzui';
import { PiXBold } from 'react-icons/pi';
import {
  websiteApi,
  TWebsiteTeamMember,
} from '@/data/api/helper/fahrschule/website';
import { uploadApi } from '@/data/api/upload-api';
import AvatarUpload from '@/components/ui/file-upload/avatar-upload';
import { useTranslations } from 'next-intl';
import SelectDropdown from '@/components/ui/select-dropdown';

interface TeamMemberFormProps {
  teamMember?: TWebsiteTeamMember;
  onClose: () => void;
  onSuccess: () => void;
}

export default function TeamMemberForm({
  teamMember,
  onClose,
  onSuccess,
}: TeamMemberFormProps) {
  const t = useTranslations('website');
  const isEditing = !!teamMember;

  const teamMemberSchema = useMemo(
    () =>
      z.object({
        name: z
          .string()
          .min(
            1,
            t('common.validation.required', {
              field: t('teamMembers.fields.name'),
            })
          ),
        role: z
          .string()
          .min(
            1,
            t('common.validation.required', {
              field: t('teamMembers.fields.role'),
            })
          ),
        section: z.enum(['ceo', 'director', 'admin']),
        bio_de: z.string().optional().nullable(),
        bio_en: z.string().optional().nullable(),
        email: z.string().email().optional().nullable().or(z.literal('')),
        phone: z.string().optional().nullable(),
        sort_order: z.number().int().min(0).optional(),
        is_active: z.boolean().optional(),
        avatar: z.union([z.instanceof(File), z.string(), z.undefined()]).optional(),
      }),
    [t]
  );

  type FormValues = z.infer<typeof teamMemberSchema>;

  const {
    register,
    handleSubmit,
    setValue,
    watch,
    control,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: zodResolver(teamMemberSchema),
    defaultValues: {
      name: teamMember?.name || '',
      role: teamMember?.role || '',
      section: teamMember?.section || 'admin',
      bio_de: teamMember?.bio_de || '',
      bio_en: teamMember?.bio_en || '',
      email: teamMember?.email || '',
      phone: teamMember?.phone || '',
      sort_order: teamMember?.sort_order ?? 0,
      is_active: teamMember?.is_active ?? true,
      avatar: teamMember?.image?.url || undefined,
    },
  });

  const sectionOptions = useMemo(
    () => [
      { name: t('teamMembers.sections.ceo'), value: 'ceo' },
      { name: t('teamMembers.sections.director'), value: 'director' },
      { name: t('teamMembers.sections.admin'), value: 'admin' },
    ],
    [t]
  );

  const mutation = useMutation({
    mutationFn: async (values: FormValues) => {
      let imageId: string | null = teamMember?.image_id || null;
      const oldImageId = teamMember?.image_id || null;

      // Upload avatar if a new file was selected
      if (values.avatar instanceof File) {
        const uploadResponse = await uploadApi.uploadFile(values.avatar);
        imageId = uploadResponse.data.file.id;

        // Delete the old image after successful upload (non-blocking)
        if (oldImageId && oldImageId !== imageId) {
          uploadApi.deleteFile(oldImageId).catch((err) => {
            console.warn("Failed to delete old avatar:", err);
          });
        }
      } else if (values.avatar === undefined && oldImageId) {
        // Avatar was cleared — delete the old image
        uploadApi.deleteFile(oldImageId).catch((err) => {
          console.warn("Failed to delete cleared avatar:", err);
        });
        imageId = null;
      }

      // Clean empty strings to null for optional fields
      const { avatar: _avatar, ...rest } = values;
      const payload = {
        ...rest,
        email: rest.email || null,
        phone: rest.phone || null,
        bio_de: rest.bio_de || null,
        bio_en: rest.bio_en || null,
        image_id: imageId,
      };
      if (isEditing) {
        return websiteApi.updateTeamMember(teamMember.id, payload);
      }
      return websiteApi.createTeamMember(payload);
    },
    onSuccess: (response) => {
      toast.success(
        response.data.message ||
          (isEditing
            ? t('teamMembers.toast.updated')
            : t('teamMembers.toast.created'))
      );
      onSuccess();
    },
    onError: (error: any) => {
      toast.error(error.response?.data?.message || t('common.toast.saveError'));
    },
  });

  return (
    <div>
      <div className="mb-6 flex items-center justify-between">
        <Title as="h3">
          {isEditing ? t('teamMembers.edit') : t('teamMembers.create')}
        </Title>
        <ActionIcon variant="outline" onClick={onClose}>
          <PiXBold className="h-4 w-4" />
        </ActionIcon>
      </div>

      <form
        onSubmit={handleSubmit((v) => mutation.mutate(v))}
        className="space-y-4"
      >
        {/* Avatar Upload */}
        <div className="flex justify-center">
          <Controller
            name="avatar"
            control={control}
            render={({ field }) => (
              <AvatarUpload
                value={field.value}
                onChange={field.onChange}
                size="lg"
                enableCrop
                cropAspectRatio={4 / 5}
                cropOutputWidth={600}
              />
            )}
          />
        </div>

        <Input
          color="primary"
          label={t('teamMembers.fields.name')}
          placeholder={t('teamMembers.placeholders.name')}
          {...register('name')}
          error={errors.name?.message}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            color="primary"
            label={t('teamMembers.fields.role')}
            placeholder={t('teamMembers.placeholders.role')}
            {...register('role')}
            error={errors.role?.message}
          />

          <Controller
            name="section"
            control={control}
            render={({ field }) => (
              <SelectDropdown
                name="section"
                label={t('teamMembers.fields.section')}
                options={sectionOptions}
                value={field.value}
                onChange={(val) => field.onChange(val as string)}
                color="primary"
              />
            )}
          />
        </div>

        <Textarea
          color="primary"
          label={t('teamMembers.fields.bioDe')}
          placeholder={t('teamMembers.placeholders.bioDe')}
          rows={3}
          {...register('bio_de')}
        />

        <Textarea
          color="primary"
          label={t('teamMembers.fields.bioEn')}
          placeholder={t('teamMembers.placeholders.bioEn')}
          rows={3}
          {...register('bio_en')}
        />

        <div className="grid gap-4 sm:grid-cols-2">
          <Input
            color="primary"
            label={t('teamMembers.fields.email')}
            placeholder={t('teamMembers.placeholders.email')}
            {...register('email')}
            error={errors.email?.message}
          />
          <Input
            color="primary"
            label={t('teamMembers.fields.phone')}
            placeholder={t('teamMembers.placeholders.phone')}
            {...register('phone')}
          />
        </div>

        <Input
          color="primary"
          label={t('teamMembers.fields.sortOrder')}
          type="number"
          {...register('sort_order', { valueAsNumber: true })}
        />

        <Switch
          color="primary"
          label={t('teamMembers.fields.active')}
          checked={watch('is_active')}
          onChange={(e) =>
            setValue('is_active', (e.target as HTMLInputElement).checked)
          }
        />

        <div className="flex justify-end gap-3 pt-4">
          <Button variant="outline" onClick={onClose}>
            {t('common.actions.cancel')}
          </Button>
          <Button type="submit" color="primary" isLoading={mutation.isPending}>
            {isEditing ? t('common.actions.save') : t('common.actions.create')}
          </Button>
        </div>
      </form>
    </div>
  );
}
