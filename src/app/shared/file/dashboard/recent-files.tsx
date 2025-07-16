'use client';

import Link from 'next/link';
import { Title } from '@/components/ui/text';
import SimpleBar from '@/components/ui/simplebar';
import { Card } from '@/app/shared/file/manager/file-grid/grid';

export default function RecentFiles({ className }: { className?: string }) {
  return (
    <div className={className}>
      <div className="col-span-full mb-3 flex items-center justify-between 2xl:mb-5">
        <Title as="h3" className="text-lg font-semibold xl:text-xl">
          Recent Files
        </Title>
        <Link
          href="/file-manager?layout=grid"
          className="text-sm font-medium text-gray-900 hover:underline"
        >
          View all
        </Link>
      </div>

      <SimpleBar>
        <div className="grid grid-flow-col gap-5">
          {[].map((item, index) => {
            return (
              <Card
                onAddToFeaturedImage={() => null}
                onPreview={() => null}
                onRemoveFeaturedImage={() => null}
                onCopyLink={() => null}
                onDownload={() => null}
                key={index}
                className="min-w-[273px] hover:-translate-y-0 hover:shadow-none"
                item={item}
                onDeleteItem={() => null}
              />
            );
          })}
        </div>
      </SimpleBar>
    </div>
  );
}
