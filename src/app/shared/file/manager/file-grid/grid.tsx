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
import { formatFileSize } from '@/utils/file-size';
import { Empty } from 'rizzui';
import { TbCloudDownload } from 'react-icons/tb';
import { MdOutlineRemoveCircleOutline } from 'react-icons/md';
import { FaRegImages } from 'react-icons/fa6';
import Favorite from '../favorite';
import { HiOutlineEye } from 'react-icons/hi';
import { formatFileType } from '@/utils/format-file-type';
import { truncate } from 'lodash';
import { getFileIconByType } from '@/utils/get-file-icon-by-type';
import { useCommonTranslation } from '@/hooks/use-translation';

export default function Grid({
  data,
  onDeleteItem,
  onCopyLink,
  onDownload,
  onAddToFeaturedImage,
  onRemoveFeaturedImage,
  onPreview,
}: {
  data: TFile[];
  onDeleteItem: (file: TFile) => void;
  onCopyLink: (url: string) => void;
  onDownload: (file: TFile) => void;
  onAddToFeaturedImage: (file: TFile) => void;
  onRemoveFeaturedImage: (file: TFile) => void;
  onPreview: (file: TFile) => void;
}) {
  const { t } = useCommonTranslation();
  
  if (!data.length) {
    return (
      <Empty
        className="mt-10 md:mt-20"
        textClassName="mt-3"
        text={t('emptyStates.noFiles')}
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
                onPreview={onPreview}
                onAddToFeaturedImage={onAddToFeaturedImage}
                onRemoveFeaturedImage={onRemoveFeaturedImage}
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
  onAddToFeaturedImage,
  onRemoveFeaturedImage,
  onPreview,
}: {
  item: TFile;
  onDeleteItem: (file: TFile) => void;
  className?: string;
  onCopyLink: (url: string) => void;
  onDownload: (file: TFile) => void;
  onAddToFeaturedImage: (file: TFile) => void;
  onRemoveFeaturedImage: (file: TFile) => void;
  onPreview: (file: TFile) => void;
}) {
  const isFeaturedImage = !!item.feat_images.length;
  return (
    <div
      className={cn(
        'relative rounded-lg border border-gray-200 bg-gray-0 p-5 shadow-sm transition-all hover:z-50 hover:-translate-y-1 hover:shadow-lg dark:bg-gray-30',
        className
      )}
    >
      <div className="flex items-start justify-between">
        <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-xl bg-gray-100">
          <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
            {getFileIconByType(item.type)}
          </div>
        </div>
        <div className="flex">
          <Favorite isFavorite={isFeaturedImage} />
          <Popover
            placement="left"
            className="z-[99] min-w-[140px] px-0 dark:bg-gray-100 [&>svg]:dark:fill-gray-100"
            content={({ setOpen }) => (
              <div className="px-2 text-gray-900">
                <Button
                  variant="text"
                  onClick={() => {
                    setOpen(false);
                    onPreview(item);
                  }}
                  className="flex w-full items-center justify-start px-2 py-2.5 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                >
                  <HiOutlineEye className="mr-2 h-5 w-5 text-gray-500" />
                  Vorschau
                </Button>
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
                {item.type.includes('image') &&
                  (isFeaturedImage ? (
                    <Button
                      onClick={() => {
                        onRemoveFeaturedImage(item);
                        setOpen(false);
                      }}
                      variant="text"
                      className="flex w-full items-center justify-start px-2 py-2 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                    >
                      <MdOutlineRemoveCircleOutline className="mr-2 h-5 w-5 text-gray-500" />
                      Aus angezeigten Bildern entfernen
                    </Button>
                  ) : (
                    <Button
                      onClick={() => {
                        onAddToFeaturedImage(item);
                        setOpen(false);
                      }}
                      variant="text"
                      className="flex w-full items-center justify-start px-2 py-2 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                    >
                      <FaRegImages className="mr-2 h-5 w-5 text-gray-500" />
                      Zu angezeigten Bildern hinzufügen
                    </Button>
                  ))}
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
        {truncate(item.original_name, { length: 40, omission: '…' })}
      </Title>
      <ul className="flex list-inside list-disc gap-3.5">
        <li className="list-none text-sm text-gray-500">
          {item.size && formatFileSize(item?.size)}
        </li>
        <li className="text-sm text-gray-500">
          {item.type ? formatFileType(item.type) : 'Unbekannt'}
        </li>
      </ul>
    </div>
  );
}
