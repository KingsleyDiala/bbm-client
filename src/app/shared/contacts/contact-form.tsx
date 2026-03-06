'use client';

import { useEffect, useRef, useCallback, useState } from 'react';
import { AddressAutofill } from '@mapbox/search-js-react';
import { useForm, useFieldArray, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslations } from 'next-intl';
import {
  PiX,
  PiPlusBold,
  PiTrash,
  PiFloppyDisk,
  PiEnvelope,
} from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import SelectBox from '@/components/ui/select';
import HeroUIDatepicker from '@/components/ui/heroui-datepicker';
import { PhoneNumber } from '@/components/ui/phone-input';
import { Loader } from '@/components/ui/loader';
import AvatarUpload from '@/components/ui/file-upload/avatar-upload';
import { uploadApi } from '@/data/api/upload-api';
import { useStackedModal } from '@/app/shared/modal-views/modal-stack/use-modal-stack';
import DuplicateWarningModal from './duplicate-warning-modal';
import {
  useContact,
  useCreateContact,
  useUpdateContact,
  useCheckDuplicates,
} from '@/hooks/api/use-contacts';
import {
  ContactEmailLabel,
  ContactPhoneLabel,
} from '@/data/api/helper/fahrschule/contact';
import type {
  TContact,
  TContactTag,
  TCreateContactInput,
  TUpdateContactInput,
  TContactEmailInput,
  TContactPhoneInput,
} from '@/data/api/helper/fahrschule/contact';
import cn from '@/utils/class-names';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { formatPhoneForApi } from '@/utils/format-phone';

// Form schema factory with translated messages
const createContactFormSchema = (t: (key: string) => string) =>
  z.object({
    first_name: z.string().min(1, t('validation.firstNameRequired')),
    last_name: z.string().min(1, t('validation.lastNameRequired')),
    company: z.string().optional().nullable(),
    position: z.string().optional().nullable(),
    birthday: z.date().optional().nullable(),
    notes: z.string().optional().nullable(),
    avatar: z.union([z.instanceof(File), z.string(), z.undefined()]).optional(),
    street: z.string().optional().nullable(),
    city: z.string().optional().nullable(),
    postal_code: z.string().optional().nullable(),
    country: z.string().optional().nullable(),
    emails: z.array(
      z.object({
        email: z.string().email(t('validation.emailInvalid')),
        label: z.enum(['PRIMARY', 'WORK', 'PERSONAL', 'OTHER']),
        is_primary: z.boolean(),
      })
    ),
    phones: z.array(
      z.object({
        phone: z.string().min(1, t('validation.phoneInvalid')),
        label: z.enum(['MOBILE', 'WORK', 'HOME', 'FAX', 'OTHER']),
        is_primary: z.boolean(),
      })
    ),
    tag_ids: z.array(z.string()),
  });

type ContactFormData = z.infer<ReturnType<typeof createContactFormSchema>>;

// Label options factory with translations
const getEmailLabels = (t: (key: string) => string) => [
  {
    value: 'PRIMARY',
    name: t('emailLabels.PRIMARY'),
    label: t('emailLabels.PRIMARY'),
  },
  { value: 'WORK', name: t('emailLabels.WORK'), label: t('emailLabels.WORK') },
  {
    value: 'PERSONAL',
    name: t('emailLabels.PERSONAL'),
    label: t('emailLabels.PERSONAL'),
  },
  {
    value: 'OTHER',
    name: t('emailLabels.OTHER'),
    label: t('emailLabels.OTHER'),
  },
];

const getPhoneLabels = (t: (key: string) => string) => [
  {
    value: 'MOBILE',
    name: t('phoneLabels.MOBILE'),
    label: t('phoneLabels.MOBILE'),
  },
  { value: 'WORK', name: t('phoneLabels.WORK'), label: t('phoneLabels.WORK') },
  { value: 'HOME', name: t('phoneLabels.HOME'), label: t('phoneLabels.HOME') },
  { value: 'FAX', name: t('phoneLabels.FAX'), label: t('phoneLabels.FAX') },
  {
    value: 'OTHER',
    name: t('phoneLabels.OTHER'),
    label: t('phoneLabels.OTHER'),
  },
];

interface ContactFormProps {
  mode: 'create' | 'edit';
  contactId: string | null;
  tags: TContactTag[];
  onClose: () => void;
}

export default function ContactForm({
  mode,
  contactId,
  tags,
  onClose,
}: ContactFormProps) {
  const t = useTranslations('contacts');
  const commonT = useTranslations('common');

  // Memoized schema and label options with translations
  const contactFormSchema = createContactFormSchema(t);
  const EMAIL_LABELS = getEmailLabels(t);
  const PHONE_LABELS = getPhoneLabels(t);

  // Modal for duplicate warning
  const { openModal, closeModal } = useStackedModal();

  // Queries & Mutations
  const { data: existingContact, isLoading: isLoadingContact } = useContact(
    contactId || ''
  );
  const createMutation = useCreateContact();
  const updateMutation = useUpdateContact();
  const checkDuplicatesMutation = useCheckDuplicates();

  const isEditing = mode === 'edit' && contactId;
  const isMutating = createMutation.isPending || updateMutation.isPending;

  // Show duplicate warning modal and handle creation
  const showDuplicateWarning = useCallback(
    (duplicates: TContact[], createData: TCreateContactInput) => {
      const handleProceed = async () => {
        closeModal();
        await createMutation.mutateAsync(createData);
      };

      openModal(
        <DuplicateWarningModal
          duplicates={duplicates}
          onCancel={closeModal}
          onProceed={handleProceed}
          isLoading={createMutation.isPending}
        />,
        { size: 'md' }
      );
    },
    [openModal, closeModal, createMutation]
  );

  // Store the original avatar URL for cleanup when replacing
  const originalAvatarUrl = useRef<string | null>(null);

  // Address autofill state
  const accessToken = process.env.NEXT_PUBLIC_MAP_BOX_ACCESS_TOKEN as string;
  const [selectedAddress, setSelectedAddress] = useState<{
    address_line1?: string;
    postcode?: string;
    place?: string;
    country?: string;
  } | null>(null);

  // Form setup
  const {
    register,
    control,
    handleSubmit,
    reset,
    setValue,
    formState: { errors, isDirty, isValid },
  } = useForm<ContactFormData>({
    resolver: zodResolver(contactFormSchema),
    mode: 'all',
    defaultValues: {
      first_name: '',
      last_name: '',
      company: '',
      position: '',
      birthday: null,
      notes: '',
      avatar: undefined,
      street: '',
      city: '',
      postal_code: '',
      country: '',
      emails: [{ email: '', label: 'PRIMARY', is_primary: true }],
      phones: [{ phone: '', label: 'MOBILE', is_primary: true }],
      tag_ids: [],
    },
  });

  // Field arrays for emails and phones
  const {
    fields: emailFields,
    append: appendEmail,
    remove: removeEmail,
  } = useFieldArray({ control, name: 'emails' });

  const {
    fields: phoneFields,
    append: appendPhone,
    remove: removePhone,
  } = useFieldArray({ control, name: 'phones' });

  // Auto-fill address fields when address is selected from autocomplete
  useEffect(() => {
    if (selectedAddress) {
      if (selectedAddress.postcode) {
        setValue('postal_code', selectedAddress.postcode, {
          shouldDirty: true,
        });
      }
      if (selectedAddress.place) {
        setValue('city', selectedAddress.place, { shouldDirty: true });
      }
      if (selectedAddress.country) {
        setValue('country', selectedAddress.country, { shouldDirty: true });
      }
    }
  }, [selectedAddress, setValue]);

  // Populate form with existing contact data
  useEffect(() => {
    if (isEditing && existingContact) {
      // Store the original avatar URL for cleanup if replaced
      originalAvatarUrl.current = existingContact.avatar_url || null;

      reset({
        first_name: existingContact.first_name,
        last_name: existingContact.last_name,
        company: existingContact.company || '',
        position: existingContact.position || '',
        birthday: existingContact.birthday
          ? new Date(existingContact.birthday)
          : null,
        notes: existingContact.notes || '',
        avatar: existingContact.avatar_url || undefined,
        street: existingContact.street || '',
        city: existingContact.city || '',
        postal_code: existingContact.postal_code || '',
        country: existingContact.country || '',
        emails:
          existingContact.emails?.map((e) => ({
            email: e.email,
            label: e.label as ContactEmailLabel,
            is_primary: e.is_primary,
          })) || [],
        phones:
          existingContact.phones?.map((p) => ({
            phone: p.phone,
            label: p.label as ContactPhoneLabel,
            is_primary: p.is_primary,
          })) || [],
        tag_ids: existingContact.tags?.map((ta) => ta.tag_id) || [],
      });
    }
  }, [isEditing, existingContact, reset]);

  // Handle form submission
  const onSubmit = async (data: ContactFormData) => {
    // Filter out empty emails and phones, cast labels to enum types
    const emails: TContactEmailInput[] = data.emails
      .filter((e) => e.email.trim() !== '')
      .map((e) => ({
        email: e.email,
        label: e.label as ContactEmailLabel,
        is_primary: e.is_primary,
      }));
    const phones: TContactPhoneInput[] = data.phones
      .filter((p) => p.phone.trim() !== '')
      .map((p) => ({
        phone: formatPhoneForApi(p.phone),
        label: p.label as ContactPhoneLabel,
        is_primary: p.is_primary,
      }));

    // Handle avatar upload if a new file is selected
    let avatarUrl: string | null = null;
    let oldFileId: string | null = null;

    // Check if we need to delete an old avatar
    const hasOldAvatar = originalAvatarUrl.current !== null;
    const isNewFileUploaded = data.avatar instanceof File;
    const isAvatarCleared = data.avatar === undefined && hasOldAvatar;
    const isAvatarReplaced = isNewFileUploaded && hasOldAvatar;

    // Extract file ID from old avatar URL for deletion (file ID is typically the last path segment before extension)
    if ((isAvatarReplaced || isAvatarCleared) && originalAvatarUrl.current) {
      try {
        const url = new URL(originalAvatarUrl.current);
        const pathSegments = url.pathname.split('/').filter(Boolean);
        const fileName = pathSegments[pathSegments.length - 1];
        // File ID might be the filename without extension or the full filename
        oldFileId = fileName?.split('.')[0] || null;
      } catch {
        // Failed to parse URL, skip deletion
        console.warn('Could not parse original avatar URL for deletion');
      }
    }

    if (data.avatar instanceof File) {
      // Upload the new avatar file
      const uploadResponse = await uploadApi.uploadFile(data.avatar);
      avatarUrl = uploadResponse.data.file.url;

      // Delete the old avatar after successful upload (non-blocking)
      if (oldFileId) {
        uploadApi.deleteFile(oldFileId).catch((err) => {
          console.warn('Failed to delete old avatar file:', err);
        });
      }
    } else if (typeof data.avatar === 'string') {
      // Keep the existing avatar URL
      avatarUrl = data.avatar;
    } else if (isAvatarCleared && oldFileId) {
      // Avatar was cleared, delete the old file (non-blocking)
      uploadApi.deleteFile(oldFileId).catch((err) => {
        console.warn('Failed to delete cleared avatar file:', err);
      });
    }

    if (isEditing && contactId) {
      const updateData: TUpdateContactInput = {
        first_name: data.first_name,
        last_name: data.last_name,
        company: data.company || null,
        position: data.position || null,
        birthday: data.birthday?.toISOString() || null,
        notes: data.notes || null,
        avatar_url: avatarUrl,
        street: data.street || null,
        city: data.city || null,
        postal_code: data.postal_code || null,
        country: data.country || null,
        emails,
        phones,
        tag_ids: data.tag_ids,
      };

      await updateMutation.mutateAsync({ id: contactId, data: updateData });
    } else {
      const createData: TCreateContactInput = {
        first_name: data.first_name,
        last_name: data.last_name,
        company: data.company || null,
        position: data.position || null,
        birthday: data.birthday?.toISOString() || null,
        notes: data.notes || null,
        avatar_url: avatarUrl,
        street: data.street || null,
        city: data.city || null,
        postal_code: data.postal_code || null,
        country: data.country || null,
        emails,
        phones,
        tag_ids: data.tag_ids,
      };

      // Check for duplicates before creating
      const emailsForCheck = emails
        .map((e) => e.email)
        .filter((email) => email && email.trim() !== '');

      const duplicateCheck = await checkDuplicatesMutation.mutateAsync({
        first_name: data.first_name,
        last_name: data.last_name,
        emails: emailsForCheck.length > 0 ? emailsForCheck : undefined,
      });

      if (
        duplicateCheck.hasDuplicates &&
        duplicateCheck.duplicates.length > 0
      ) {
        // Show duplicate warning modal
        showDuplicateWarning(duplicateCheck.duplicates, createData);
        return;
      }

      // No duplicates, proceed with creation
      await createMutation.mutateAsync(createData);
    }
  };

  // Loading state for edit mode
  if (isEditing && isLoadingContact) {
    return (
      <div className="flex h-full items-center justify-center">
        <Loader size="lg" />
      </div>
    );
  }

  return (
    <div className="flex h-full flex-col overflow-hidden bg-gray-0">
      {/* Header */}
      <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 px-6 py-4">
        <h2 className="text-lg font-semibold text-gray-900">
          {isEditing ? t('form.editTitle') : t('form.createTitle')}
        </h2>
        <button
          onClick={onClose}
          className="rounded-full p-2 text-gray-400 hover:bg-gray-100 hover:text-gray-600"
        >
          <PiX className="h-5 w-5" />
        </button>
      </div>

      {/* Form - Scrollable */}
      <form
        onSubmit={handleSubmit(onSubmit)}
        className="flex flex-1 flex-col overflow-hidden"
      >
        <div className="flex-1 overflow-y-auto p-6">
          <div className="space-y-6">
            {/* Basic Info */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-gray-500">
                {t('form.sections.basicInfo')}
              </h3>

              {/* Avatar Upload */}
              <div className="flex justify-center">
                <Controller
                  name="avatar"
                  control={control}
                  render={({ field }) => (
                    <AvatarUpload
                      value={field.value}
                      onChange={field.onChange}
                      placeholder={t('form.uploadPhoto')}
                      size="lg"
                    />
                  )}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  color="primary"
                  label={`${t('fields.firstName')} ${t('labels.required')}`}
                  {...register('first_name')}
                  error={errors.first_name?.message}
                />
                <Input
                  color="primary"
                  label={`${t('fields.lastName')} ${t('labels.required')}`}
                  {...register('last_name')}
                  error={errors.last_name?.message}
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <Input
                  color="primary"
                  label={`${t('fields.company')} ${t('labels.optional')}`}
                  {...register('company')}
                />
                <Input
                  color="primary"
                  label={`${t('fields.position')} ${t('labels.optional')}`}
                  {...register('position')}
                />
              </div>

              <Controller
                name="birthday"
                control={control}
                render={({ field }) => (
                  <HeroUIDatepicker
                    value={field.value}
                    onChange={field.onChange}
                    label={`${t('fields.birthday')} ${t('labels.optional')}`}
                    maxDate={
                      new Date(
                        new Date().setFullYear(new Date().getFullYear() - 16)
                      )
                    }
                  />
                )}
              />
            </div>

            {/* Emails */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium uppercase text-gray-500">
                  {t('form.sections.emails')}
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    appendEmail({ email: '', label: 'WORK', is_primary: false })
                  }
                >
                  <PiPlusBold className="me-1 h-3 w-3" />
                  {commonT('actions.add')}
                </Button>
              </div>

              {emailFields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-2">
                  <div className="flex-1">
                    <Input
                      color="primary"
                      type="email"
                      placeholder={t('placeholders.email')}
                      {...register(`emails.${index}.email`)}
                      prefix={<PiEnvelope className="h-4 w-4 text-gray-400" />}
                      error={errors.emails?.[index]?.email?.message}
                    />
                  </div>
                  <Controller
                    name={`emails.${index}.label`}
                    control={control}
                    render={({ field }) => (
                      <SelectBox
                        color="primary"
                        value={field.value}
                        onChange={field.onChange}
                        options={EMAIL_LABELS}
                        className="w-32"
                        getOptionValue={(opt) => opt.value}
                        getOptionDisplayValue={(opt) => opt.label}
                      />
                    )}
                  />
                  <Controller
                    name={`emails.${index}.is_primary`}
                    control={control}
                    render={({ field }) => (
                      <CheckboxComponent
                        {...field}
                        checked={field.value}
                        label={t('labels.primary')}
                        className="mt-2"
                      />
                    )}
                  />
                  {emailFields.length > 1 && (
                    <Button
                      type="button"
                      variant="text"
                      color="danger"
                      size="sm"
                      onClick={() => removeEmail(index)}
                      className="mt-1"
                    >
                      <PiTrash className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Phones */}
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-medium uppercase text-gray-500">
                  {t('form.sections.phones')}
                </h3>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    appendPhone({
                      phone: '',
                      label: 'MOBILE',
                      is_primary: false,
                    })
                  }
                >
                  <PiPlusBold className="me-1 h-3 w-3" />
                  {commonT('actions.add')}
                </Button>
              </div>

              {phoneFields.map((field, index) => (
                <div key={field.id} className="flex items-start gap-2">
                  <div className="flex-1">
                    <Controller
                      name={`phones.${index}.phone`}
                      control={control}
                      render={({ field }) => (
                        <PhoneNumber
                          color="primary"
                          variant="outline"
                          country="de"
                          enableSearch
                          value={field.value}
                          onChange={(value) => field.onChange(value)}
                          error={errors.phones?.[index]?.phone?.message}
                        />
                      )}
                    />
                  </div>
                  <Controller
                    name={`phones.${index}.label`}
                    control={control}
                    render={({ field }) => (
                      <SelectBox
                        color="primary"
                        value={field.value}
                        onChange={field.onChange}
                        options={PHONE_LABELS}
                        className="w-32"
                        getOptionValue={(opt) => opt.value}
                        getOptionDisplayValue={(opt) => opt.label}
                      />
                    )}
                  />
                  <Controller
                    name={`phones.${index}.is_primary`}
                    control={control}
                    render={({ field }) => (
                      <CheckboxComponent
                        {...field}
                        checked={field.value}
                        label={t('labels.primary')}
                        className="mt-2"
                      />
                    )}
                  />
                  {phoneFields.length > 1 && (
                    <Button
                      type="button"
                      variant="text"
                      color="danger"
                      size="sm"
                      onClick={() => removePhone(index)}
                      className="mt-1"
                    >
                      <PiTrash className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              ))}
            </div>

            {/* Address */}
            <div className="space-y-4">
              {accessToken ? (
                // @ts-expect-error - AddressAutofill has a type mismatch with React 18
                <AddressAutofill
                  accessToken={accessToken}
                  options={{ language: 'de', country: 'DE' }}
                  onRetrieve={(res: {
                    features: Array<{
                      properties: {
                        address_line1?: string;
                        postcode?: string;
                        place?: string;
                        country?: string;
                      };
                    }>;
                  }) => {
                    const feature = res.features[0];
                    if (feature?.properties) {
                      setSelectedAddress({
                        address_line1: feature.properties.address_line1,
                        postcode: feature.properties.postcode,
                        place: feature.properties.place,
                        country: feature.properties.country,
                      });
                    }
                  }}
                >
                  <Input
                    color="primary"
                    label={`${t('fields.street')} ${t('labels.optional')}`}
                    placeholder={t('placeholders.street')}
                    {...register('street')}
                    autoComplete="address-line1"
                  />
                </AddressAutofill>
              ) : (
                <Input
                  color="primary"
                  label={`${t('fields.street')} ${t('labels.optional')}`}
                  placeholder={t('placeholders.street')}
                  {...register('street')}
                />
              )}

              <div className="grid grid-cols-3 gap-4">
                <Input
                  color="primary"
                  label={`${t('fields.postalCode')} ${t('labels.optional')}`}
                  placeholder={t('placeholders.postalCode')}
                  {...register('postal_code')}
                  autoComplete="postal-code"
                />
                <div className="col-span-2">
                  <Input
                    color="primary"
                    label={`${t('fields.city')} ${t('labels.optional')}`}
                    placeholder={t('placeholders.city')}
                    {...register('city')}
                    autoComplete="address-level2"
                  />
                </div>
              </div>

              <Input
                color="primary"
                label={`${t('fields.country')} ${t('labels.optional')}`}
                placeholder={t('placeholders.country')}
                {...register('country')}
                autoComplete="country-name"
              />
            </div>

            {/* Tags */}
            {tags.length > 0 && (
              <div className="space-y-4">
                <h3 className="text-sm font-medium uppercase text-gray-500">
                  {t('form.sections.tags')}
                </h3>

                <Controller
                  name="tag_ids"
                  control={control}
                  render={({ field }) => (
                    <div className="flex flex-wrap gap-2">
                      {tags.map((tag) => {
                        const isSelected = field.value.includes(tag.id);
                        return (
                          <button
                            key={tag.id}
                            type="button"
                            onClick={() => {
                              if (isSelected) {
                                field.onChange(
                                  field.value.filter((id) => id !== tag.id)
                                );
                              } else {
                                field.onChange([...field.value, tag.id]);
                              }
                            }}
                            className={cn(
                              'inline-flex items-center rounded-full px-3 py-1.5 text-sm font-medium transition-all',
                              isSelected
                                ? 'text-gray-0 ring-2 ring-offset-1'
                                : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            )}
                            style={
                              isSelected
                                ? {
                                    backgroundColor: tag.color,
                                    // Ring color handled via Tailwind classes
                                  }
                                : undefined
                            }
                          >
                            {tag.name}
                          </button>
                        );
                      })}
                    </div>
                  )}
                />
              </div>
            )}

            {/* Notes */}
            <div className="space-y-4">
              <h3 className="text-sm font-medium uppercase text-gray-500">
                {t('form.sections.notes')}
              </h3>

              <Textarea
                color="primary"
                label={`${t('fields.notes')} ${t('labels.optional')}`}
                {...register('notes')}
                rows={4}
                placeholder={t('placeholders.notes')}
              />
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="flex flex-shrink-0 items-center justify-end gap-3 border-t border-gray-200 px-6 py-4">
          <Button type="button" variant="outline" onClick={onClose}>
            {commonT('actions.cancel')}
          </Button>
          <Button
            type="submit"
            color="primary"
            isLoading={isMutating}
            disabled={!isValid || (!isDirty && !!isEditing)}
          >
            <PiFloppyDisk className="me-1.5 h-4 w-4" />
            {isEditing ? commonT('actions.save') : commonT('actions.create')}
          </Button>
        </div>
      </form>
    </div>
  );
}
