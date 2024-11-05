'use client';

import { PiArrowLineUpBold } from 'react-icons/pi';
import { Button } from '@/components/ui/button';
import cn from '@/utils/class-names';
import { exportToCSV } from '@/utils/export-to-csv';

type ExportButtonProps = {
  data: unknown[];
  header: string;
  fileName: string;
  className?: string;
  variant?: 'text' | 'outline' | 'solid' | 'flat' | undefined;
};

export default function ExportButton({
  data,
  header,
  fileName,
  className,
  variant = 'outline',
}: ExportButtonProps) {
  return (
    <Button
      variant={variant}
      onClick={() => exportToCSV(data, header, fileName)}
      className={cn('w-full @lg:w-auto', className)}
    >
      <PiArrowLineUpBold className="me-1.5 h-[17px] w-[17px] hover:border-primary hover:text-primary" />
      Exportieren
    </Button>
  );
}
