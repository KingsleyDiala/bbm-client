'use client';

import { useState, useMemo, useCallback, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { useTranslations } from 'next-intl';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import MultiSelect from '@/components/ui/multi-select';
import { Title, Text, Badge, Loader, RadioGroup, Radio } from 'rizzui';
import toast from 'react-hot-toast';
import {
  PiArrowLeft,
  PiMagnifyingGlass,
  PiCheck,
  PiUser,
  PiTrash,
  PiWarningCircle,
} from 'react-icons/pi';
import { Modal } from '@/components/ui/modal';
import cn from '@/utils/class-names';
import { routes } from '@/config/routes';
import { useDebounce } from '@/hooks/use-debounce';
import { useFeedbackModal } from '@/hooks/use-feedback-modal';

import useClassStore from 'store/fs-manager/class-store';
import usePriceListStore from 'store/fs-manager/finsuite/price-list-store';
import useTrainingHoursStore from 'store/fs-manager/finsuite/training-hours-store';
import { TStudent } from 'store/fs-manager/types';
import studentApiHelper from '@/data/api/helper/fahrschule/students-data';
import { trainingHourHelper } from '@/data/api/helper/fahrschule/finSuite/training-hours';
import {
  CostEstimateType,
  CostEstimateLineItem,
  CreateCostEstimateInput,
} from '@/data/api/helper/fahrschule/cost-estimate-data';
import { useCreateCostEstimate } from '@/hooks/api/use-cost-estimates';

// ============================================================================
// TYPES
// ============================================================================

type DiscountType = 'NONE' | 'PERCENTAGE' | 'FIXED';

interface LineItemRow extends CostEstimateLineItem {
  id: string;
  entry_type_id?: string;
  is_mandatory: boolean;
  mandatory_hours: number;
}

interface FormData {
  type: CostEstimateType;
  student_id?: string;
  recipient_name: string;
  recipient_email: string;
  recipient_phone: string;
  recipient_address: string;
  recipient_city: string;
  recipient_postcode: string;
  class_id: string;
  price_list_id: string;
  discount_type: DiscountType;
  discount_value: number;
  notes: string;
}

// ============================================================================
// SCHEMA FACTORY
// ============================================================================

const createFormSchema = (t: (key: string) => string) =>
  z.object({
    type: z.nativeEnum(CostEstimateType),
    student_id: z.string().optional(),
    recipient_name: z.string().min(1, t('validation.recipientNameRequired')),
    recipient_email: z
      .string()
      .email(t('validation.invalidEmail'))
      .or(z.literal(''))
      .optional(),
    recipient_phone: z.string().optional(),
    recipient_address: z.string().optional(),
    recipient_city: z.string().optional(),
    recipient_postcode: z.string().optional(),
    class_id: z.string().min(1, t('validation.classRequired')),
    price_list_id: z.string().min(1, t('validation.priceListRequired')),
    discount_type: z.enum(['NONE', 'PERCENTAGE', 'FIXED']),
    discount_value: z.number().min(0),
    notes: z.string().optional(),
  });

// ============================================================================
// COMPONENT
// ============================================================================

export default function CreateEstimateView() {
  const router = useRouter();
  const t = useTranslations('costEstimate');
  const tCommon = useTranslations('common');
  const { showError } = useFeedbackModal();

  // Stores
  const classStore = useClassStore();
  const priceListStore = usePriceListStore();
  const trainingHoursStore = useTrainingHoursStore();

  // State
  const [activeTab, setActiveTab] = useState<CostEstimateType>(
    CostEstimateType.STUDENT
  );
  const [searchQuery, setSearchQuery] = useState('');
  const [students, setStudents] = useState<TStudent[]>([]);
  const [isLoadingStudents, setIsLoadingStudents] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState<TStudent | null>(null);
  const [lineItems, setLineItems] = useState<LineItemRow[]>([]);
  const [itemToDelete, setItemToDelete] = useState<LineItemRow | null>(null);
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  const debouncedSearch = useDebounce(searchQuery, 300);

  // Mutation
  const createMutation = useCreateCostEstimate();

  // Create schema with translations
  const formSchema = useMemo(() => createFormSchema(t), [t]);

  // Form
  const {
    control,
    handleSubmit,
    watch,
    setValue,
    reset,
    formState: { errors },
  } = useForm<FormData>({
    resolver: zodResolver(formSchema),
    defaultValues: {
      type: CostEstimateType.STUDENT,
      recipient_name: '',
      recipient_email: '',
      recipient_phone: '',
      recipient_address: '',
      recipient_city: '',
      recipient_postcode: '',
      class_id: '',
      price_list_id: '',
      discount_type: 'NONE',
      discount_value: 0,
      notes: '',
    },
  });

  const watchClassId = watch('class_id');
  const watchPriceListId = watch('price_list_id');
  const watchDiscountType = watch('discount_type');
  const watchDiscountValue = watch('discount_value');

  // ============================================================================
  // EFFECTS
  // ============================================================================

  // Load training hours data if not already loaded
  useEffect(() => {
    if (trainingHoursStore.trainingHours.length === 0) {
      trainingHourHelper
        .getAll()
        .then((response) => {
          trainingHoursStore.setTrainingHours(response.data || []);
        })
        .catch((error) => {
          console.error('Failed to load training hours:', error);
        });
    }
  }, [trainingHoursStore]);

  // Search students
  useEffect(() => {
    if (activeTab !== CostEstimateType.STUDENT) return;
    if (!debouncedSearch || debouncedSearch.length < 2) {
      setStudents([]);
      return;
    }

    setIsLoadingStudents(true);
    studentApiHelper
      .getAll({ search: debouncedSearch, limit: 20 })
      .then((response) => {
        setStudents(response.data || []);
      })
      .catch(() => {
        setStudents([]);
      })
      .finally(() => {
        setIsLoadingStudents(false);
      });
  }, [debouncedSearch, activeTab]);

  // Load line items from price list with training hours
  useEffect(() => {
    if (!watchPriceListId || !watchClassId) {
      setLineItems([]);
      return;
    }

    // Filter items by selected price list and class
    const classItems = priceListStore.priceListItems.filter(
      (item) =>
        item.price_list_id === watchPriceListId &&
        item.class?.id === watchClassId
    );

    // Get training hours for the selected class
    const classTrainingHours = trainingHoursStore.trainingHours.filter(
      (th) => th.class_id === watchClassId && !th.deleted_at && !th.archived_at
    );

    // Convert to line items with training hours
    const newLineItems: LineItemRow[] = classItems.map((item) => {
      // Find matching training hour by product_id (entry_type.id)
      const trainingHour = classTrainingHours.find(
        (th) => th.product_id === item.entry_type?.id
      );

      const mandatoryHours = trainingHour?.mandatory_hours || 0;
      const isMandatory = mandatoryHours > 0;
      // Use mandatory hours as quantity if available, otherwise default to 1
      const quantity = isMandatory ? mandatoryHours : 1;

      return {
        id: item.id,
        entry_type_id: item.entry_type?.id,
        description: item.description || item.entry_type?.name || 'Position',
        quantity,
        unit_price: item.main_class_price || 0,
        total: (item.main_class_price || 0) * quantity,
        category: item.entry_type?.category || undefined,
        tax_rate: item.tax_rate?.rate || 19,
        is_mandatory: isMandatory,
        mandatory_hours: mandatoryHours,
      };
    });

    setLineItems(newLineItems);
  }, [
    watchPriceListId,
    watchClassId,
    priceListStore.priceListItems,
    trainingHoursStore.trainingHours,
  ]);

  // ============================================================================
  // COMPUTED VALUES
  // ============================================================================

  const subtotal = useMemo(() => {
    return lineItems.reduce((sum, item) => sum + item.total, 0);
  }, [lineItems]);

  const discountAmount = useMemo(() => {
    if (watchDiscountType === 'NONE' || !watchDiscountValue) return 0;
    if (watchDiscountType === 'PERCENTAGE') {
      return (subtotal * watchDiscountValue) / 100;
    }
    return watchDiscountValue;
  }, [subtotal, watchDiscountType, watchDiscountValue]);

  const taxableAmount = subtotal - discountAmount;
  const taxAmount = taxableAmount * 0.19;
  const totalAmount = taxableAmount + taxAmount;

  // Options
  const classOptions = useMemo(() => {
    return classStore.classes.map((cls) => ({
      value: cls.id,
      name: cls.name,
      label: cls.name,
      category: cls.category,
    }));
  }, [classStore.classes]);

  const priceListOptions = useMemo(() => {
    return priceListStore.priceLists
      .filter((pl) => !pl.archived_at && !pl.deleted_at)
      .map((pl) => ({
        value: pl.id,
        name: pl.name,
        label: (
          <div className="flex items-center gap-2">
            <span>{pl.name}</span>
            {pl.is_standard && (
              <Badge size="sm" className="bg-green-100 text-green-700">
                Standard
              </Badge>
            )}
          </div>
        ),
      }));
  }, [priceListStore.priceLists]);

  // ============================================================================
  // HANDLERS
  // ============================================================================

  const handleTabChange = (tab: CostEstimateType) => {
    setActiveTab(tab);
    setValue('type', tab);
    if (tab === CostEstimateType.CUSTOM) {
      setSelectedStudent(null);
      setValue('student_id', undefined);
    }
  };

  const handleStudentSelect = useCallback(
    (student: TStudent) => {
      setSelectedStudent(student);
      setValue('student_id', student.id);
      setValue('recipient_name', `${student.first_name} ${student.last_name}`);
      setValue('recipient_email', student.email || '');
      setValue('recipient_phone', student.telephone || '');
      setValue('recipient_address', student.address || '');
      setValue('recipient_city', student.city || '');
      setValue('recipient_postcode', student.postcode || '');

      // Auto-select class if student has one
      if (student.classes && student.classes.length > 0) {
        setValue('class_id', student.classes[0].id);
      }

      // Auto-select price list if student has one
      if (student.price_list_id) {
        setValue('price_list_id', student.price_list_id);
      }
    },
    [setValue]
  );

  const handleQuantityChange = useCallback(
    (itemId: string, quantity: number) => {
      setLineItems((prev) =>
        prev.map((item) =>
          item.id === itemId
            ? { ...item, quantity, total: item.unit_price * quantity }
            : item
        )
      );
    },
    []
  );

  const handleDeleteClick = useCallback((item: LineItemRow) => {
    if (item.is_mandatory) {
      // Show confirmation modal for mandatory items
      setItemToDelete(item);
      setShowDeleteModal(true);
    } else {
      // Delete directly for non-mandatory items
      setLineItems((prev) => prev.filter((li) => li.id !== item.id));
    }
  }, []);

  const handleConfirmDelete = useCallback(() => {
    if (itemToDelete) {
      setLineItems((prev) => prev.filter((li) => li.id !== itemToDelete.id));
      setItemToDelete(null);
      setShowDeleteModal(false);
    }
  }, [itemToDelete]);

  const handleCancelDelete = useCallback(() => {
    setItemToDelete(null);
    setShowDeleteModal(false);
  }, []);

  const onSubmit = async (data: FormData) => {
    if (lineItems.length === 0) {
      showError(
        t('create.lineItemsSection.selectAtLeastOne'),
        { title: t('errors.title') }
      );
      return;
    }

    const input: CreateCostEstimateInput = {
      type: data.type,
      student_id:
        data.type === CostEstimateType.STUDENT ? data.student_id : undefined,
      recipient_name: data.recipient_name,
      recipient_email: data.recipient_email || undefined,
      recipient_phone: data.recipient_phone || undefined,
      recipient_address: data.recipient_address || undefined,
      recipient_city: data.recipient_city || undefined,
      recipient_postcode: data.recipient_postcode || undefined,
      class_id: data.class_id,
      price_list_id: data.price_list_id,
      line_items: lineItems.map(({ id, ...item }) => item),
      discount_type:
        data.discount_type === 'NONE' ? undefined : data.discount_type,
      discount_value:
        data.discount_type === 'NONE' ? undefined : data.discount_value,
      notes: data.notes || undefined,
    };

    try {
      await createMutation.mutateAsync(input);
      toast.success(t('messages.created'));
      router.push(routes.fsManager.finSuite.costEstimates.index);
    } catch (error: any) {
      showError(
        error?.response?.data?.message ||
          error?.message ||
          t('errors.createFailed'),
        { title: t('errors.title') }
      );
    }
  };

  // ============================================================================
  // FORMAT HELPERS
  // ============================================================================

  const formatCurrency = (amount: number) => {
    return new Intl.NumberFormat('de-DE', {
      style: 'currency',
      currency: 'EUR',
    }).format(amount);
  };

  // ============================================================================
  // RENDER
  // ============================================================================

  return (
    <div className="mt-4 @container">
      {/* Header */}
      <div className="mb-6 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <Button
            variant="outline"
            size="sm"
            onClick={() =>
              router.push(routes.fsManager.finSuite.costEstimates.index)
            }
          >
            <PiArrowLeft className="me-1.5 h-4 w-4" />
            {tCommon('actions.back')}
          </Button>
          <div>
            <Title as="h1" className="text-xl font-semibold">
              {t('create.title')}
            </Title>
            <Text className="text-sm text-gray-500">
              {t('create.subtitle')}
            </Text>
          </div>
        </div>
      </div>

      <form id="cost-estimate-form" onSubmit={handleSubmit(onSubmit)}>
        <div className="grid gap-6 @3xl:grid-cols-3">
          {/* Left Column - Form */}
          <div className="space-y-6 @3xl:col-span-2">
            {/* Tab Selection */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <div className="mb-4 flex gap-2">
                <Button
                  type="button"
                  color={
                    activeTab === CostEstimateType.STUDENT
                      ? 'primary'
                      : 'DEFAULT'
                  }
                  variant={
                    activeTab === CostEstimateType.STUDENT ? 'solid' : 'outline'
                  }
                  onClick={() => handleTabChange(CostEstimateType.STUDENT)}
                  className="flex-1"
                >
                  {t('create.tabs.student')}
                </Button>
                <Button
                  type="button"
                  variant={
                    activeTab === CostEstimateType.CUSTOM ? 'solid' : 'outline'
                  }
                  color={
                    activeTab === CostEstimateType.CUSTOM
                      ? 'primary'
                      : 'DEFAULT'
                  }
                  onClick={() => handleTabChange(CostEstimateType.CUSTOM)}
                  className="flex-1"
                >
                  {t('create.tabs.custom')}
                </Button>
              </div>

              {/* Student Mode */}
              {activeTab === CostEstimateType.STUDENT && (
                <div className="space-y-4">
                  <Title as="h3" className="text-sm font-semibold">
                    {t('create.studentMode.title')}
                  </Title>

                  {/* Student Search */}
                  <div className="relative">
                    <Input
                      color="primary"
                      placeholder={t('create.studentMode.searchPlaceholder')}
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      prefix={
                        <PiMagnifyingGlass className="h-4 w-4 text-gray-400" />
                      }
                      suffix={isLoadingStudents ? <Loader size="sm" /> : null}
                    />
                  </div>

                  {/* Student Results */}
                  {students.length > 0 && !selectedStudent && (
                    <div className="max-h-48 overflow-y-auto rounded-lg border border-gray-200">
                      {students.map((student) => (
                        <button
                          key={student.id}
                          type="button"
                          onClick={() => handleStudentSelect(student)}
                          className={cn(
                            'flex w-full items-center gap-3 border-b border-gray-100 p-3 text-left transition-colors last:border-0',
                            'hover:bg-gray-50'
                          )}
                        >
                          <div className="flex h-8 w-8 items-center justify-center rounded-full bg-gray-100">
                            <PiUser className="h-4 w-4 text-gray-600" />
                          </div>
                          <div className="flex-1">
                            <Text className="font-medium">
                              {student.first_name} {student.last_name}
                            </Text>
                            <Text className="text-xs text-gray-500">
                              {student.email}
                            </Text>
                          </div>
                          {student.classes && student.classes.length > 0 && (
                            <Badge
                              size="sm"
                              className="bg-blue-100 text-blue-700"
                            >
                              {student.classes[0].name}
                            </Badge>
                          )}
                        </button>
                      ))}
                    </div>
                  )}

                  {/* Selected Student */}
                  {selectedStudent && (
                    <div className="flex items-center justify-between rounded-lg border border-green-200 bg-green-50 p-3 dark:border-green-800 dark:bg-green-950/30">
                      <div className="flex items-center gap-3">
                        <div className="flex h-8 w-8 items-center justify-center rounded-full bg-green-100">
                          <PiCheck className="h-4 w-4 text-green-600" />
                        </div>
                        <div>
                          <Text className="font-medium">
                            {selectedStudent.first_name}{' '}
                            {selectedStudent.last_name}
                          </Text>
                          <Text className="text-xs text-gray-500">
                            {selectedStudent.email}
                          </Text>
                        </div>
                      </div>
                      <Button
                        type="button"
                        variant="text"
                        size="sm"
                        onClick={() => {
                          setSelectedStudent(null);
                          setSearchQuery('');
                          reset();
                        }}
                      >
                        {tCommon('actions.change')}
                      </Button>
                    </div>
                  )}

                  {!selectedStudent && searchQuery.length < 2 && (
                    <Text className="text-center text-sm text-gray-500">
                      {t('create.studentMode.selectStudent')}
                    </Text>
                  )}
                </div>
              )}

              {/* Custom Mode */}
              {activeTab === CostEstimateType.CUSTOM && (
                <div className="space-y-4">
                  <Title as="h3" className="text-sm font-semibold">
                    {t('create.customMode.title')}
                  </Title>

                  <div className="grid gap-4 @lg:grid-cols-2">
                    <Controller
                      name="recipient_name"
                      control={control}
                      render={({ field }) => (
                        <Input
                          color="primary"
                          label={t('fields.recipientName') + ' *'}
                          {...field}
                          error={errors.recipient_name?.message}
                        />
                      )}
                    />
                    <Controller
                      name="recipient_email"
                      control={control}
                      render={({ field }) => (
                        <Input
                          color="primary"
                          type="email"
                          label={t('fields.recipientEmail')}
                          {...field}
                          error={errors.recipient_email?.message}
                        />
                      )}
                    />
                    <Controller
                      name="recipient_phone"
                      control={control}
                      render={({ field }) => (
                        <Input
                          color="primary"
                          label={t('fields.recipientPhone')}
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      name="recipient_address"
                      control={control}
                      render={({ field }) => (
                        <Input
                          color="primary"
                          label={t('fields.recipientAddress')}
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      name="recipient_postcode"
                      control={control}
                      render={({ field }) => (
                        <Input
                          color="primary"
                          label={t('fields.recipientPostcode')}
                          {...field}
                        />
                      )}
                    />
                    <Controller
                      name="recipient_city"
                      control={control}
                      render={({ field }) => (
                        <Input
                          color="primary"
                          label={t('fields.recipientCity')}
                          {...field}
                        />
                      )}
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Class & Price List Selection */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Title
                as="h3"
                className="mb-4 text-sm font-semibold uppercase text-gray-500"
              >
                {t('create.classSection.title')}
              </Title>
              <div className="grid gap-4 @lg:grid-cols-2">
                <Controller
                  name="class_id"
                  control={control}
                  render={({ field }) => (
                    <MultiSelect
                      label={t('create.classSection.selectClass') + ' *'}
                      placeholder={t('create.classSection.selectClass')}
                      options={classOptions}
                      withSection
                      value={field.value ? [field.value] : []}
                      onChange={(values) => field.onChange(values[0] || '')}
                      error={errors.class_id?.message}
                      multiple={false}
                      searchable
                    />
                  )}
                />
                <Controller
                  name="price_list_id"
                  control={control}
                  render={({ field }) => (
                    <MultiSelect
                      label={t('create.classSection.selectPriceList') + ' *'}
                      placeholder={t('create.classSection.selectPriceList')}
                      options={priceListOptions}
                      value={field.value ? [field.value] : []}
                      onChange={(values) => field.onChange(values[0] || '')}
                      error={errors.price_list_id?.message}
                      multiple={false}
                      searchable
                    />
                  )}
                />
              </div>
            </div>

            {/* Line Items */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Title
                as="h3"
                className="mb-4 text-sm font-semibold uppercase text-gray-500"
              >
                {t('create.lineItemsSection.title')}
              </Title>

              {lineItems.length === 0 ? (
                <Text className="py-8 text-center text-gray-500">
                  {watchClassId && watchPriceListId
                    ? t('create.lineItemsSection.noItemsForCombination')
                    : t('create.lineItemsSection.selectClassAndPriceList')}
                </Text>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full">
                    <thead>
                      <tr className="border-b text-left text-sm text-gray-500">
                        <th className="pb-2 font-medium">
                          {t('create.lineItemsSection.description')}
                        </th>
                        <th
                          className="pb-2 text-center font-medium"
                          style={{ width: 100 }}
                        >
                          {t('create.lineItemsSection.quantity')}
                        </th>
                        <th className="pb-2 text-right font-medium">
                          {t('create.lineItemsSection.unitPrice')}
                        </th>
                        <th className="pb-2 text-right font-medium">
                          {t('create.lineItemsSection.total')}
                        </th>
                        <th
                          className="pb-2 text-center font-medium"
                          style={{ width: 60 }}
                        >
                          {t('create.lineItemsSection.actions')}
                        </th>
                      </tr>
                    </thead>
                    <tbody>
                      {lineItems.map((item) => (
                        <tr key={item.id} className="border-b last:border-0">
                          <td className="py-3">
                            <div className="flex items-center gap-2">
                              <span>{item.description}</span>
                              {item.is_mandatory && (
                                <Badge
                                  size="sm"
                                  className="bg-amber-100 text-amber-700"
                                >
                                  {t('create.lineItemsSection.mandatory')}
                                </Badge>
                              )}
                            </div>
                          </td>
                          <td className="py-3">
                            <Input
                              color="primary"
                              type="number"
                              min={0}
                              value={item.quantity}
                              onChange={(e) =>
                                handleQuantityChange(
                                  item.id,
                                  parseInt(e.target.value) || 0
                                )
                              }
                              className="w-20 text-center"
                            />
                          </td>
                          <td className="py-3 text-right">
                            {formatCurrency(item.unit_price)}
                          </td>
                          <td className="py-3 text-right font-medium">
                            {formatCurrency(item.total)}
                          </td>
                          <td className="py-3 text-center">
                            <Button
                              type="button"
                              variant="text"
                              size="sm"
                              color="danger"
                              onClick={() => handleDeleteClick(item)}
                              className="p-1"
                              title={t('create.lineItemsSection.deleteItem')}
                            >
                              <PiTrash className="h-4 w-4" />
                            </Button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>

            {/* Discount */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Title
                as="h3"
                className="mb-4 text-sm font-semibold uppercase text-gray-500"
              >
                {t('create.discountSection.title')}
              </Title>
              <div className="flex flex-wrap items-end gap-4">
                <Controller
                  name="discount_type"
                  control={control}
                  render={({ field }) => (
                    <RadioGroup
                      color="primary"
                      value={field.value}
                      setValue={field.onChange}
                      className="flex gap-4"
                    >
                      <Radio
                        color="primary"
                        label={t('create.discountSection.noDiscount')}
                        value="NONE"
                      />
                      <Radio
                        color="primary"
                        label={t('create.discountSection.percentage')}
                        value="PERCENTAGE"
                      />
                      <Radio
                        color="primary"
                        label={t('create.discountSection.fixed')}
                        value="FIXED"
                      />
                    </RadioGroup>
                  )}
                />
                {watchDiscountType !== 'NONE' && (
                  <Controller
                    name="discount_value"
                    control={control}
                    render={({ field }) => (
                      <Input
                        color="primary"
                        type="number"
                        min={0}
                        step={watchDiscountType === 'PERCENTAGE' ? 1 : 0.01}
                        max={
                          watchDiscountType === 'PERCENTAGE' ? 100 : undefined
                        }
                        {...field}
                        onChange={(e) =>
                          field.onChange(parseFloat(e.target.value) || 0)
                        }
                        suffix={watchDiscountType === 'PERCENTAGE' ? '%' : '€'}
                        className="w-32"
                      />
                    )}
                  />
                )}
              </div>
            </div>

            {/* Notes */}
            <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
              <Controller
                name="notes"
                control={control}
                render={({ field }) => (
                  <Textarea
                    color="primary"
                    label={t('fields.notes')}
                    placeholder={t('create.notesPlaceholder')}
                    rows={3}
                    {...field}
                  />
                )}
              />
            </div>
          </div>

          {/* Right Column - Summary */}
          <div className="@3xl:col-span-1">
            <div className="sticky top-4 space-y-6">
              {/* Price Summary */}
              <div className="rounded-lg border border-gray-200 bg-gray-0 p-4">
                <Title
                  as="h3"
                  className="mb-4 text-sm font-semibold uppercase text-gray-500"
                >
                  {t('create.summary.title')}
                </Title>
                <div className="space-y-2">
                  <div className="flex justify-between">
                    <Text className="text-gray-600">
                      {t('create.summary.subtotal')}
                    </Text>
                    <Text>{formatCurrency(subtotal)}</Text>
                  </div>
                  {discountAmount > 0 && (
                    <div className="flex justify-between text-green-600">
                      <Text>{t('create.summary.discount')}</Text>
                      <Text>-{formatCurrency(discountAmount)}</Text>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <Text className="text-gray-600">
                      {t('create.summary.tax')}
                    </Text>
                    <Text>{formatCurrency(taxAmount)}</Text>
                  </div>
                  <div className="mt-2 flex justify-between border-t pt-2">
                    <Text className="font-semibold">
                      {t('create.summary.total')}
                    </Text>
                    <Text className="text-lg font-bold">
                      {formatCurrency(totalAmount)}
                    </Text>
                  </div>
                </div>
              </div>

              <div className="flex flex-col gap-3">
                <Button
                  type="submit"
                  className="w-full"
                  color="primary"
                  form="cost-estimate-form"
                  isLoading={createMutation.isPending}
                  disabled={lineItems.length === 0}
                >
                  {createMutation.isPending
                    ? t('create.creating')
                    : t('actions.create')}
                </Button>

                {/* Cancel Button */}
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={() =>
                    router.push(routes.fsManager.finSuite.costEstimates.index)
                  }
                >
                  {t('create.cancel')}
                </Button>
              </div>
            </div>
          </div>
        </div>
      </form>

      {/* Delete Mandatory Item Confirmation Modal */}
      <Modal isOpen={showDeleteModal} onClose={handleCancelDelete} size="sm">
        <div className="p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full bg-amber-100">
              <PiWarningCircle className="h-5 w-5 text-amber-600" />
            </div>
            <Title as="h4" className="text-lg font-semibold">
              {t('create.lineItemsSection.mandatoryWarning.title')}
            </Title>
          </div>
          <Text className="mb-6 text-gray-600">
            {t('create.lineItemsSection.mandatoryWarning.message', {
              hours: itemToDelete?.mandatory_hours || 0,
            })}
          </Text>
          <div className="flex justify-end gap-3">
            <Button variant="outline" onClick={handleCancelDelete}>
              {t('create.lineItemsSection.mandatoryWarning.cancel')}
            </Button>
            <Button color="danger" onClick={handleConfirmDelete}>
              {t('create.lineItemsSection.mandatoryWarning.confirm')}
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
