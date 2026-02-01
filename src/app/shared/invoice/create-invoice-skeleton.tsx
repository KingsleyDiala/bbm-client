'use client';

import cn from '@/utils/class-names';

// Skeleton building blocks
const SkeletonPulse = ({ className }: { className?: string }) => (
  <div className={cn('animate-pulse rounded bg-gray-200', className)} />
);

const SkeletonText = ({
  width = 'w-full',
  className,
}: {
  width?: string;
  className?: string;
}) => <SkeletonPulse className={cn('h-4', width, className)} />;

const SkeletonLabel = ({ width = 'w-24' }: { width?: string }) => (
  <SkeletonPulse className={cn('mb-2 h-4', width)} />
);

const SkeletonInput = () => (
  <div>
    <SkeletonLabel />
    <SkeletonPulse className="h-10 w-full rounded-md" />
  </div>
);

const SkeletonTextarea = ({ rows = 3 }: { rows?: number }) => (
  <div>
    <SkeletonLabel />
    <SkeletonPulse
      className={cn('w-full rounded-md', rows === 3 ? 'h-20' : 'h-24')}
    />
  </div>
);

const SkeletonDropdown = () => (
  <div>
    <SkeletonLabel width="w-32" />
    <SkeletonPulse className="h-10 w-full rounded-md" />
  </div>
);

const SkeletonButton = ({ width = 'w-32' }: { width?: string }) => (
  <SkeletonPulse className={cn('h-10 rounded-md', width)} />
);

// Preview card skeleton
const SkeletonPreviewCard = () => (
  <div className="rounded-lg border border-gray-200 bg-gray-50 p-4">
    <div className="flex items-start gap-3">
      <SkeletonPulse className="h-10 w-10 rounded-full" />
      <div className="flex-1 space-y-2">
        <SkeletonText width="w-40" />
        <SkeletonText width="w-32" />
        <SkeletonText width="w-48" />
      </div>
    </div>
  </div>
);

// Form section wrapper skeleton
const SkeletonFormSection = ({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) => (
  <div className={cn('grid grid-cols-2 gap-6 pb-7', className)}>
    <div className="col-span-2 flex flex-col gap-2 @5xl:col-span-1">
      <SkeletonText width="w-32" className="h-5" />
      <SkeletonText width="w-48" className="h-3" />
    </div>
    <div className="col-span-2 @5xl:col-span-1">
      <div className="grid grid-cols-2 gap-4">{children}</div>
    </div>
  </div>
);

// Line items table skeleton
const SkeletonLineItemsTable = () => (
  <div className="border-t border-dashed border-gray-200 pt-7">
    <div className="flex flex-col gap-2 @5xl:flex-row @5xl:items-center @5xl:justify-between">
      <div className="flex flex-col gap-2">
        <SkeletonText width="w-24" className="h-5" />
        <SkeletonText width="w-56" className="h-3" />
      </div>
    </div>

    {/* Table header */}
    <div className="mt-6 rounded-t-lg border border-gray-200 bg-gray-50 p-3">
      <div className="grid grid-cols-12 gap-4">
        <div className="col-span-4">
          <SkeletonText width="w-20" />
        </div>
        <div className="col-span-3">
          <SkeletonText width="w-24" />
        </div>
        <div className="col-span-1">
          <SkeletonText width="w-12" />
        </div>
        <div className="col-span-2">
          <SkeletonText width="w-14" />
        </div>
        <div className="col-span-2">
          <SkeletonText width="w-16" />
        </div>
      </div>
    </div>

    {/* Table row */}
    <div className="border border-t-0 border-gray-200 p-3">
      <div className="grid grid-cols-12 items-center gap-4">
        <div className="col-span-4">
          <SkeletonPulse className="h-10 w-full rounded-md" />
        </div>
        <div className="col-span-3">
          <SkeletonPulse className="h-10 w-full rounded-md" />
        </div>
        <div className="col-span-1">
          <SkeletonPulse className="h-10 w-full rounded-md" />
        </div>
        <div className="col-span-2">
          <SkeletonPulse className="h-10 w-full rounded-md" />
        </div>
        <div className="col-span-2 flex items-center justify-between">
          <SkeletonText width="w-16" />
          <SkeletonPulse className="h-8 w-8 rounded" />
        </div>
      </div>
    </div>

    {/* Add item button */}
    <div className="mt-4">
      <SkeletonButton width="w-36" />
    </div>

    {/* Totals */}
    <div className="mt-6 flex justify-end">
      <div className="w-72 space-y-3">
        <div className="flex justify-between">
          <SkeletonText width="w-24" />
          <SkeletonText width="w-20" />
        </div>
        <div className="flex justify-between">
          <SkeletonText width="w-20" />
          <SkeletonText width="w-20" />
        </div>
        <div className="flex justify-between">
          <SkeletonText width="w-16" />
          <SkeletonText width="w-20" />
        </div>
        <div className="flex justify-between border-t border-gray-200 pt-3">
          <SkeletonText width="w-20" className="h-5" />
          <SkeletonText width="w-24" className="h-5" />
        </div>
      </div>
    </div>
  </div>
);

interface CreateInvoiceSkeletonProps {
  showPreview?: boolean;
}

export default function CreateInvoiceSkeleton({
  showPreview = false,
}: CreateInvoiceSkeletonProps) {
  return (
    <div
      className={cn(
        'flex h-[calc(100vh-190px)] gap-4 transition-all duration-300',
        showPreview ? 'flex-col min-[1600px]:flex-row' : ''
      )}
    >
      {/* Form Section */}
      <div
        className={cn(
          'flex min-h-0 flex-1 flex-col transition-all duration-300 @container',
          showPreview
            ? 'w-full min-[1600px]:w-[55%] min-[1600px]:min-w-[700px] min-[1600px]:flex-initial'
            : 'w-full'
        )}
      >
        {/* Scrollable form content */}
        <div className="flex-1 overflow-y-auto pr-2">
          <div className="grid grid-cols-1 gap-8 divide-y divide-dashed divide-gray-200 pb-10 @2xl:gap-10 @3xl:gap-12">
            {/* Sender Section */}
            <SkeletonFormSection>
              <div className="col-span-2">
                <SkeletonDropdown />
              </div>
              <div className="col-span-2">
                <SkeletonPreviewCard />
              </div>
            </SkeletonFormSection>

            {/* Customer Section */}
            <SkeletonFormSection className="pt-7">
              <div className="col-span-2">
                <div className="mb-4 flex items-end gap-3">
                  <div className="flex-1">
                    <SkeletonDropdown />
                  </div>
                  <SkeletonButton width="w-36" />
                </div>
                <SkeletonPreviewCard />
              </div>
            </SkeletonFormSection>

            {/* Schedule Section */}
            <SkeletonFormSection className="pt-7">
              <div className="col-span-2 grid grid-cols-1 items-end gap-5 @lg:grid-cols-2 @5xl:grid-cols-3">
                <SkeletonInput />
                <SkeletonDropdown />
                <SkeletonDropdown />
              </div>
            </SkeletonFormSection>

            {/* Notes Section */}
            <SkeletonFormSection className="pt-7">
              <SkeletonTextarea />
              <SkeletonTextarea />
              <div className="col-span-2">
                <SkeletonInput />
              </div>
              <div className="col-span-2">
                <SkeletonDropdown />
                <div className="mt-3">
                  <SkeletonPreviewCard />
                </div>
              </div>
            </SkeletonFormSection>

            {/* Line Items Section */}
            <SkeletonLineItemsTable />
          </div>
        </div>
      </div>

      {/* Preview Panel Skeleton */}
      {showPreview && (
        <div className="min-h-0 w-full flex-1 overflow-hidden min-[1600px]:min-w-[500px] min-[1600px]:flex-1">
          <div className="flex h-full flex-col overflow-hidden rounded-lg border border-gray-200 bg-gray-100 shadow-lg">
            {/* Preview Header */}
            <div className="flex flex-shrink-0 items-center justify-between border-b border-gray-200 bg-gray-0 px-4 py-3">
              <div className="flex items-center gap-2">
                <SkeletonText width="w-32" />
                <SkeletonPulse className="h-5 w-8 rounded" />
              </div>
              <SkeletonPulse className="h-8 w-8 rounded" />
            </div>

            {/* Preview Content */}
            <div className="flex-1 overflow-hidden p-4">
              <div className="mx-auto w-full max-w-[520px]">
                {/* A4-like document skeleton */}
                <div className="animate-pulse rounded-lg border border-gray-200 bg-gray-0 p-6 shadow-sm">
                  {/* Header */}
                  <div className="mb-6 flex items-start justify-between border-b border-gray-200 pb-4">
                    <SkeletonPulse className="h-12 w-32 rounded" />
                    <div className="text-right">
                      <SkeletonPulse className="mb-2 ml-auto h-6 w-24 rounded" />
                      <SkeletonPulse className="ml-auto h-5 w-16 rounded-full" />
                    </div>
                  </div>

                  {/* Meta section */}
                  <div className="mb-6 grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <SkeletonText width="w-32" />
                      <SkeletonText width="w-24" />
                      <SkeletonText width="w-40" />
                    </div>
                    <div className="space-y-2 text-right">
                      <SkeletonText width="w-28" className="ml-auto" />
                      <SkeletonText width="w-32" className="ml-auto" />
                      <SkeletonText width="w-24" className="ml-auto" />
                    </div>
                  </div>

                  {/* Customer */}
                  <div className="mb-6 space-y-2">
                    <SkeletonText width="w-36" />
                    <SkeletonText width="w-48" />
                    <SkeletonText width="w-40" />
                  </div>

                  {/* Table */}
                  <div className="mb-6">
                    <div className="mb-2 flex justify-between border-b border-gray-200 pb-2">
                      <SkeletonText width="w-24" />
                      <SkeletonText width="w-16" />
                      <SkeletonText width="w-16" />
                      <SkeletonText width="w-16" />
                    </div>
                    <div className="flex justify-between py-2">
                      <SkeletonText width="w-40" />
                      <SkeletonText width="w-8" />
                      <SkeletonText width="w-16" />
                      <SkeletonText width="w-16" />
                    </div>
                  </div>

                  {/* Totals */}
                  <div className="flex justify-end">
                    <div className="w-48 space-y-2">
                      <div className="flex justify-between">
                        <SkeletonText width="w-20" />
                        <SkeletonText width="w-16" />
                      </div>
                      <div className="flex justify-between">
                        <SkeletonText width="w-16" />
                        <SkeletonText width="w-16" />
                      </div>
                      <div className="flex justify-between border-t border-gray-200 pt-2">
                        <SkeletonText width="w-16" className="h-5" />
                        <SkeletonText width="w-20" className="h-5" />
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
