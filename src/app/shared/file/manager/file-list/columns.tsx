'use client';

import Image from 'next/image';
import {
  PiCopySimple,
  PiDotsThreeOutlineVerticalFill,
  PiTrashSimple,
} from 'react-icons/pi';
import { HeaderCell } from '@/components/ui/table';
import { Title } from '@/components/ui/text';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { ActionIcon } from '@/components/ui/action-icon';
import { Button } from '@/components/ui/button';
import { Popover } from '@/components/ui/popover';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { getFileIconByType } from '@/utils/get-file-icon-by-type';
import { formatFileSize } from '@/utils/file-size';
import { Tooltip } from '@heroui/react';
import { TbCloudDownload } from 'react-icons/tb';
import { FaRegImages } from 'react-icons/fa6';
import { MdOutlineRemoveCircleOutline } from 'react-icons/md';
import Favorite from '../favorite';
import { HiOutlineEye } from 'react-icons/hi';
import { formatFileType } from '@/utils/format-file-type';
import { truncate } from 'lodash';
import DateCell from '@/components/ui/date-cell';

type Columns = {
  data: any[];
  sortConfig?: any;
  handleSelectAll: any;
  checkedItems: string[];
  onDeleteItem: (file: TFile) => void;
  onHeaderCellClick: (value: string) => void;
  onChecked?: (id: string) => void;
  onDownload: (file: TFile) => void;
  onCopy: (url: string) => void;
  onAddToFeaturedImage: (file: TFile) => void;
  onRemoveFeaturedImage: (file: TFile) => void;
  onViewFile: (file: TFile) => void;
};

export const getColumns = ({
  data,
  sortConfig,
  checkedItems,
  onDeleteItem,
  onHeaderCellClick,
  handleSelectAll,
  onChecked,
  onDownload,
  onCopy,
  onAddToFeaturedImage,
  onRemoveFeaturedImage,
  onViewFile,
}: Columns) => [
  {
    title: (
      <div className="ps-2">
        <CheckboxComponent
          className="cursor-pointer"
          checked={checkedItems?.length === data?.length}
          value={checkedItems?.length === data?.length}
          onChange={() => handleSelectAll()}
        />
      </div>
    ),
    dataIndex: 'checked',
    key: 'checked',
    width: 30,
    render: (_: any, row: any) => (
      <div className="inline-flex ps-2">
        <CheckboxComponent
          className="cursor-pointer"
          checked={checkedItems.includes(row.id)}
          value={checkedItems.includes(row.id)}
          onChange={() => onChecked && onChecked(row.id)}
        />
      </div>
    ),
  },
  {
    title: <HeaderCell title="Name" />,
    dataIndex: 'name',
    key: 'name',
    width: 320,
    render: (_: string, file: TFile) => (
      <div className="flex items-center">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-gray-100">
          {getFileIconByType(file.type)}
        </div>
        <div className="ml-3 rtl:ml-0 rtl:mr-3">
          <Title as="h6" className="mb-0.5 !text-sm font-medium">
            {truncate(file.original_name, { length: 40, omission: '…' })}
          </Title>
        </div>
      </div>
    ),
  },
  {
    title: <HeaderCell title="Größe" />,
    dataIndex: 'size',
    key: 'size',
    width: 130,
    render: (value: any) => (
      <span className="text-gray-500">{formatFileSize(value)}</span>
    ),
  },
  {
    title: <HeaderCell title="Typ" />,
    dataIndex: 'type',
    key: 'type',
    width: 130,
    render: (value: string) => (
      <span className="capitalize text-gray-500">
        {value ? formatFileType(value) : 'Unbekannt'}
      </span>
    ),
  },
  {
    title: (
      <HeaderCell
        title="Erstellt am"
        sortable
        ascending={
          sortConfig?.direction === 'asc' && sortConfig?.key === 'created_at'
        }
      />
    ),
    onHeaderCell: () => onHeaderCellClick('created_at'),
    dataIndex: 'created_at',
    key: 'created_at',
    width: 200,
    render: (_: string, row: TFile) => (
      <DateCell date={new Date(row.created_at)} />
    ),
  },
  {
    title: <HeaderCell title="Referenz" />,
    dataIndex: 'shared',
    key: 'shared',
    width: 200,
    render: (_: any, row: TFile) => {
      return (
        <div className="flex items-center justify-start">
          {[...row.students, ...row.instructors, ...row.users].map((x) => {
            return (
              <Tooltip
                key={`fileavatar-${x.id}`}
                content={`${x.first_name} ${x.last_name}`}
              >
                <Image
                  src={x.image?.url ?? ''}
                  width={30}
                  height={30}
                  className="-me-2 aspect-square rounded-full border-2 border-gray-0 dark:border-gray-50"
                  alt="File Avatar"
                />
              </Tooltip>
            );
          })}
        </div>
      );
    },
  },
  {
    title: <></>,
    dataIndex: 'action',
    key: 'action',
    width: 130,
    render: (_: string, row: TFile) => {
      const isFeaturedImage = !!row.feat_images.length;
      return (
        <div className="flex items-center justify-end gap-3">
          <Favorite isFavorite={isFeaturedImage} />
          <Tooltip size="sm" content={'Vorschau'} placement="top">
            <ActionIcon
              tag="span"
              size="sm"
              variant="outline"
              className=" cursor-pointer hover:!border-primary hover:text-primary"
              onClick={() => onViewFile(row)}
            >
              <HiOutlineEye className="h-4 w-4 opacity-60" />
            </ActionIcon>
          </Tooltip>
          <Popover
            placement="left"
            className="z-50 min-w-[140px] px-2 dark:bg-gray-100 [&>svg]:dark:fill-gray-100"
            content={({ setOpen }) => (
              <div className="text-gray-900">
                <Button
                  onClick={() => {
                    onCopy(row.url);
                    setOpen(false);
                  }}
                  variant="text"
                  className="flex w-full items-center justify-start px-2 py-2 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                >
                  <PiCopySimple className="mr-2 h-5 w-5 text-gray-500" />
                  Link Kopieren
                </Button>

                {row.type.includes('image') &&
                  (isFeaturedImage ? (
                    <Button
                      onClick={() => {
                        onRemoveFeaturedImage(row);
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
                        onAddToFeaturedImage(row);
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
                  onClick={() => onDownload(row)}
                  variant="text"
                  className="flex w-full items-center justify-start px-2 py-2 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                >
                  <TbCloudDownload className="mr-2 h-5 w-5 text-gray-500" />
                  Herunterladen
                </Button>
                <Button
                  variant="text"
                  className="flex w-full items-center justify-start px-2 py-2 hover:bg-gray-100 focus:outline-none dark:hover:bg-gray-50"
                  onClick={() => onDeleteItem(row)}
                >
                  <PiTrashSimple className="mr-2 h-5 w-5 text-gray-500" />
                  Löschen
                </Button>
              </div>
            )}
          >
            <ActionIcon variant="text">
              <PiDotsThreeOutlineVerticalFill className="h-[18px] w-[18px] text-gray-500" />
            </ActionIcon>
          </Popover>
        </div>
      );
    },
  },
];
