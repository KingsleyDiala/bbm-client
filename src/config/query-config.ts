import { DefaultOptions } from 'react-query';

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
};

// Default query config for react-query
export const QUERY_CONFIG: DefaultOptions['queries'] = {
  cacheTime: 10 * 60 * 1000, // How long unused data stays in cache (10 min)
  staleTime: 5 * 60 * 1000, // How long data is considered "fresh" (5 min)
  retry: 1, // Number of retry attempts on failure
  refetchOnReconnect: true, // Refetch on network reconnect
  refetchOnWindowFocus: true, // Refetch when window/tab regains focus
  refetchInterval: 10 * 60 * 1000, // Set to ms for polling, or false to disable
  refetchIntervalInBackground: false, // Polling even when window is not focused
  suspense: false, // Enable React Suspense for queries
  keepPreviousData: true, // Keep old data while fetching new
  enabled: true, // If false, disables the query
  refetchOnMount: true,
};
