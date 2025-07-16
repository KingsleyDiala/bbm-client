'use client';

import {
  PiCopySimple,
  PiDotsThreeOutlineVerticalFill,
  PiTrashSimple,
} from 'react-icons/pi';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { Title } from '@/components/ui/text';
import cn from '@/utils/class-names';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { getFileIcon } from '@/utils/get-file-icon';
import { formatFileSize } from '@/utils/file-size';
import Image from 'next/image';
import { Empty } from 'rizzui';
import { TbCloudDownload } from 'react-icons/tb';

export default function Grid({
  data,
  onDeleteItem,
  onCopyLink,
  onDownload,
}: {
  data: TFile[];
  onDeleteItem: (file: TFile) => void;
  onCopyLink: (url: string) => void;
  onDownload: (file: TFile) => void;
}) {
  if (!data.length) {
    return (
      <Empty
        className="mt-10 md:mt-20"
        textClassName="mt-3"
        text="Keine Datei gefunden"
      />
    );
  }
  return (
    <div className="@container">
      <div className="grid grid-cols-1 gap-5 @md:grid-cols-2 @2xl:grid-cols-3 @3xl:grid-cols-4 @7xl:grid-cols-5">
        {data?.map((item: TFile) => {
          return (
            item && (
              <Card
                onCopyLink={onCopyLink}
                onDownload={onDownload}
                item={item}
                key={item.id}
                onDeleteItem={onDeleteItem}
              />
            )
          );
        })}
      </div>
    </div>
  );
}

export function Card({
  item,
  onDeleteItem,
  className,
  onCopyLink,
  onDownload,
}: {
  item: TFile;
  onDeleteItem: (file: TFile) => void;
  className?: string;
  onCopyLink: (url: string) => void;
  onDownload: (file: TFile) => void;
}) {
  return (
    <div
      className={cn(
        'relative rounded-lg border border-gray-200 bg-gray-0 p-5 shadow-sm transition-all hover:z-50 hover:-translate-y-1 hover:shadow-lg dark:bg-gray-30',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
          <figure className="h-7 w-7">
            <Image
              src={getFileIcon(item)}
              className="aspect-square"
              width={26}
              height={26}
              alt={item.original_name}
            />
          </figure>
        </div>
        <div className="flex">
          {/* <Favorite /> */}
          <Popover
            placement="left"
            className="z-[99] min-w-[140px] px-0 dark:bg-gray-100 [&>svg]:dark:fill-gray-100"
            content={({ setOpen }) => (
              <div className="px-2 text-gray-900">
                <Button
                  variant="text"
                  onClick={() => {
                    onCopyLink(item.url);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-start px-2 py-2.5 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                >
                  <PiCopySimple className="mr-2 h-5 w-5 text-gray-500" />
                  Link kopieren
                </Button>
                <Button
                  variant="text"
                  onClick={() => {
                    onDownload(item);
                    setOpen(false);
                  }}
                  className="flex w-full items-center justify-start px-2 py-2.5 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                >
                  <TbCloudDownload className="mr-2 h-5 w-5 text-gray-500" />
                  Herunterladen
                </Button>
                <Button
                  variant="text"
                  className="flex w-full items-center justify-start px-2 py-2.5 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                  onClick={() => {
                    onDeleteItem(item);
                    setOpen(false);
                  }}
                >
                  <PiTrashSimple className="mr-2 h-5 w-5 text-gray-500" />
                  Löschen
                </Button>
              </div>
            )}
          >
            <ActionIcon title={'More Options'} variant="text">
              <PiDotsThreeOutlineVerticalFill className="h-5 w-5 text-gray-500" />
            </ActionIcon>
          </Popover>
        </div>
      </div>
      <Title
        as="h4"
        className="mb-1 truncate text-sm font-medium text-gray-800"
      >
        {item?.original_name}
      </Title>
      <ul className="flex list-inside list-disc gap-3.5">
        <li className="list-none text-sm text-gray-500">
          {item.size && formatFileSize(item?.size)}
        </li>
        <li className="text-sm text-gray-500">{item.type}</li>
      </ul>
    </div>
  );
}
