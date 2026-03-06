import { DefaultOptions } from '@tanstack/react-query';

/**
 * =============================================================================
 * TanStack Query v5 Migration Notes
 * =============================================================================
 *
 * This project uses TanStack Query v5 (formerly React Query). Key differences
 * from v3/v4 that affect our codebase:
 *
 * 1. QUERY SYNTAX (Object-based API)
 *    Before: useQuery(queryKey, queryFn, options)
 *    After:  useQuery({ queryKey, queryFn, ...options })
 *
 * 2. MUTATION SYNTAX
 *    Before: useMutation(mutationFn, options)
 *    After:  useMutation({ mutationFn, ...options })
 *
 * 3. RENAMED OPTIONS
 *    - cacheTime → gcTime (garbage collection time)
 *    - keepPreviousData → placeholderData: (prev) => prev
 *    - onError/onSuccess in queries → Use global handlers or useEffect
 *
 * 4. QUERY KEY REQUIREMENTS
 *    - Must always be an array: [QUERY_KEYS.EXAMPLE, param]
 *    - String keys no longer supported
 *
 * 5. INVALIDATE QUERIES SYNTAX
 *    Before: queryClient.invalidateQueries(queryKey)
 *    After:  queryClient.invalidateQueries({ queryKey })
 *
 * 6. ERROR HANDLING
 *    Global error handlers are configured in app-providers.tsx using
 *    QueryCache and MutationCache. Individual onError callbacks are
 *    no longer recommended for queries.
 *
 * 7. PLACEHOLDER DATA FOR PAGINATION
 *    For paginated queries, add: placeholderData: (previousData) => previousData
 *    This prevents UI flickering when changing pages.
 *
 * @see https://tanstack.com/query/v5/docs/framework/react/guides/migrating-to-v5
 */

export const QUERY_KEYS = {
  INSTRUCTOR_FORM_DEPENDENCY_DATA: 'instructor_form_dependency_data',
  CLASSES: 'classes',
  VEHICLES: 'vehicles',
  AVATARS: 'avatars',
  STUDENTS: 'students',
  STUDENT_FORM_DEPENDENCY_DATA: 'student_form_dependency_data',
  BRANCHES: 'branches',
  TUVS: 'tuvs',
  PAYMENT_METHODS: 'payment_methods',
  CREDIT_RULES: 'credit_rules',
  CREDIT_TRANSACTIONS: 'credit_transactions',
  STUDENT_BALANCE: 'student_balance',
  CAN_BOOK: 'can_book',
  COUPONS: 'coupons',
  TRAINING_COURSES: 'training_courses',
  AVAILABLE_INSTRUCTORS: 'available_instructors',
  AVAILABLE_VEHICLES: 'available_vehicles',
  APPOINTMENT_TYPES: 'appointment_types',
  AVAILABLE_EXAMS: 'available_exams',
  VEHICLE_APPOINTMENTS: 'vehicle_appointments',
  INSTRUCTOR_APPOINTMENTS: 'instructor_appointments',
  INSTRUCTORS: 'instructors',
  STUDENT: 'student',
  CHAPTERS: 'chapters',
  FILTER_DATA: 'filter_data',
  TRAINING_DETAILS: 'training_details',
  ENTRY_TYPES: 'entry_types',
  TAX_RATES: 'tax_rates',
  PRICE_LIST_ITEMS: 'price_list_items',
  PRICE_LISTS: 'price_lists',
  DOCUMENT_TEMPLATES: 'document_templates',
  DOCUMENT_TEMPLATE_DEPENDENCIES: 'document_template_dependencies',
  DOCUMENT_LAYOUT_CONFIGS: 'document_layout_configs',
  DOCUMENT_LAYOUT_CONFIG_DEFAULTS: 'document_layout_config_defaults',
  STUDENT_DOCUMENTS: 'student_documents',
  BENEFACTORS: 'benefactors',
  COURSES: 'courses',
  TEST_PLANS: 'test_plans',
  STUDENT_EXAMS: 'student_exams',
  STUDENT_EXAM_STATS: 'student_exam_stats',
  USERS: 'users',
  COUNTRIES: 'countries',
  ADDRESS_SEARCH: 'address_search',
  FILES_QUERY: 'files',
  FILES_ANALYTICS: 'files_analytics',
  INSTRUCTOR_EVENTS: 'instructor_events',
  LESSON_TEMPLATES: 'lesson_templates',
  COMPLIANCE_DOCUMENTS: 'compliance_documents',
  COMPLIANCE_VALIDATION: 'compliance_validation',
  LICENSE_APPLICATIONS: 'license_applications',
  EXPIRED_LICENSE_APPLICATIONS: 'expired_license_applications',
  REAPPLY_ELIGIBILITY: 'reapply_eligibility',
  EXAM_ELIGIBILITY: 'exam_eligibility',
  COMPANY_SETTINGS: 'company_settings',
  CANCELLATION_POLICY: 'cancellation_policy',
  STRIPE_SETTINGS: 'stripe_settings',
  // Phase 4-6: Payment System
  INVOICE_LINE_ITEMS: 'invoice_line_items',
  PAYMENT_REMINDERS: 'payment_reminders',
  OVERDUE_INVOICES: 'overdue_invoices',
  STUDENT_BENEFACTOR_CONFIGS: 'student_benefactor_configs',
  COVERAGE_CALCULATION: 'coverage_calculation',
  // Invoice Lifecycle
  INVOICES: 'invoices',
  INVOICE: 'invoice',
  STUDENT_INVOICES: 'student_invoices',
  // RBAC Management
  ROLES: 'roles',
  PERMISSIONS: 'permissions',
  // Data Retention
  RETENTION_CONFIGS: 'retention_configs',
  RETENTION_LOGS: 'retention_logs',
  RETENTION_CLEANUP: 'retention_cleanup',
  RETENTION_HOLDS: 'retention_holds',
  // Calendar
  CALENDAR_FORM_DEPENDENCIES: 'calendar_form_dependencies',
  // Analytics
  ANALYTICS_OVERVIEW: 'analytics_overview',
  ANALYTICS_STUDENTS: 'analytics_students',
  ANALYTICS_LESSONS: 'analytics_lessons',
  ANALYTICS_INSTRUCTORS: 'analytics_instructors',
  ANALYTICS_INSTRUCTOR_OWN: 'analytics_instructor_own',
  ANALYTICS_EXAMS: 'analytics_exams',
  ANALYTICS_FINANCIAL: 'analytics_financial',
  ANALYTICS_VEHICLES: 'analytics_vehicles',
  // Phase 2+ Analytics
  ANALYTICS_BOOKING_CONVERSION: 'analytics_booking_conversion',
  ANALYTICS_CANCELLATIONS: 'analytics_cancellations',
  ANALYTICS_RETENTION: 'analytics_retention',
  ANALYTICS_UTILIZATION: 'analytics_utilization',
  ANALYTICS_TEST_CENTERS: 'analytics_test_centers',
  ANALYTICS_COMPLIANCE: 'analytics_compliance',
  // Payment Collection Wizard
  PAYMENT_COLLECTION_SETTINGS: 'payment_collection_settings',
  PAYMENT_COLLECTION_PAYER_INFO: 'payment_collection_payer_info',
  PAYMENT_COLLECTION_UNPAID_INVOICES: 'payment_collection_unpaid_invoices',
  PAYMENT_COLLECTION_ADVANCE_PREVIEW: 'payment_collection_advance_preview',
  PAYMENT_RECORDS: 'payment_records',
  PAYMENT_RECORD: 'payment_record',
  // Financial Reconciliation
  RECONCILIATION_DASHBOARD: 'reconciliation_dashboard',
  RECONCILIATION_DISCREPANCIES: 'reconciliation_discrepancies',
  RECONCILIATION_DISCREPANCY: 'reconciliation_discrepancy',
  RECONCILIATION_RUNS: 'reconciliation_runs',
  RECONCILIATION_RUN: 'reconciliation_run',
  RECONCILIATION_RUN_PROGRESS: 'reconciliation_run_progress',
  RECONCILIATION_PENDING_COUNT: 'reconciliation_pending_count',
  // Financial Ledger
  LEDGER_ENTRIES: 'ledger_entries',
  // Bulk Regeneration
  BULK_REGENERATION_STATUS: 'bulk_regeneration_status',
  // Standalone Invoice System
  STANDALONE_CURRENT_BUSINESS: 'standalone_current_business',
  STANDALONE_INVOICES: 'standalone_invoices',
  STANDALONE_INVOICE: 'standalone_invoice',
  STANDALONE_CUSTOMERS: 'standalone_customers',
  STANDALONE_CUSTOMER: 'standalone_customer',
  STANDALONE_PRODUCTS: 'standalone_products',
  STANDALONE_PRODUCT: 'standalone_product',
  STANDALONE_CATEGORIES: 'standalone_categories',
  STANDALONE_RECURRING: 'standalone_recurring',
  STANDALONE_RECURRING_SCHEDULE: 'standalone_recurring_schedule',
  STANDALONE_BRANDING: 'standalone_branding',
  STANDALONE_PAYMENT_SETTINGS: 'standalone_payment_settings',
  STANDALONE_SENDER_PRESETS: 'standalone_sender_presets',
  STANDALONE_SENDER_PRESET: 'standalone_sender_preset',
  STANDALONE_SENDER_OPTIONS: 'standalone_sender_options',
  // Bank Account Presets
  STANDALONE_BANK_ACCOUNT_PRESETS: 'standalone_bank_account_presets',
  STANDALONE_BANK_ACCOUNT_PRESET: 'standalone_bank_account_preset',
  STANDALONE_BANK_ACCOUNT_OPTIONS: 'standalone_bank_account_options',
  // Email System
  EMAILS: 'emails',
  EMAIL: 'email',
  EMAIL_STATS: 'email_stats',
  EMAIL_SEARCH: 'email_search',
  EMAIL_LABELS: 'email_labels',
  EMAIL_LABEL: 'email_label',
  EMAIL_TEMPLATES: 'email_templates',
  EMAIL_TEMPLATE: 'email_template',
  EMAIL_ACCOUNTS: 'email_accounts',
  EMAIL_ACCOUNT: 'email_account',
  // Email Drafts
  EMAIL_DRAFTS: 'email_drafts',
  EMAIL_DRAFT: 'email_draft',
  // Scheduled Emails
  SCHEDULED_EMAILS: 'scheduled_emails',
  SCHEDULED_EMAIL: 'scheduled_email',
  // Email Attachments
  EMAIL_ATTACHMENTS: 'email_attachments',
  EMAIL_ATTACHMENT: 'email_attachment',
  // Activity Log
  MY_ACTIVITY_LOGS: 'my_activity_logs',
  // Onboarding
  ONBOARDING_CHECKLIST_COUNTS: 'onboarding_checklist_counts',
};

/**
 * Default query configuration for TanStack Query v5
 *
 * These defaults are applied to all queries unless overridden.
 * See migration notes above for v5-specific changes.
 */
export const QUERY_CONFIG: DefaultOptions['queries'] = {
  // How long unused data stays in cache before garbage collection (10 min)
  // Renamed from cacheTime in v5
  gcTime: 10 * 60 * 1000,

  // How long data is considered "fresh" before becoming stale (5 min)
  staleTime: 5 * 60 * 1000,

  // Number of retry attempts on failure
  retry: 1,

  // Refetch on network reconnect
  refetchOnReconnect: true,

  // Refetch when window/tab regains focus
  refetchOnWindowFocus: true,

  // Polling interval (10 min). Set to false to disable
  refetchInterval: 10 * 60 * 1000,

  // Whether to poll when window is not focused
  refetchIntervalInBackground: false,

  // Whether the query is enabled by default
  enabled: true,

  // Whether to refetch on mount
  refetchOnMount: true,

  // NOTE: placeholderData must be set per-query for pagination support
  // Example: placeholderData: (previousData) => previousData
};
