import React from 'react';
import { Collapse } from '@/components/ui/collapse';
import { PiCaretDownBold, PiCheckBold } from 'react-icons/pi';
import { cn } from '@/lib/utils';
import { MediaPreview } from '@/components/ui/file-upload/upload-zone';
import { TFile } from '@/data/api/helper/fahrschule/upload';
import { Skeleton } from '@/components/ui/skeleton';
import { Empty } from 'rizzui';
import { useTranslations } from 'next-intl';

interface FeaturedAvatarsProps {
  avatars: TFile[];
  isLoading?: boolean;
  className?: string;
  onSelect?: (image: TFile | undefined) => void;
  selectedAvatar?: TFile;
  loadingCount?: number;
  defaultOpen?: boolean;
  buttonTitle?: string;
}
const FeaturedAvatars: React.FC<FeaturedAvatarsProps> = (props) => {
  const t = useTranslations('common');
  const [selected, setSelected] = React.useState<TFile | undefined>(
    props.selectedAvatar
  );

  const handleOnSelect = (image: TFile) => {
    if (selected?.id === image.id) {
      setSelected(undefined);
      props.onSelect && props.onSelect(undefined);
    } else {
      setSelected(image);
      props.onSelect?.(image);
    }
  };
  return (
    <Collapse
      defaultOpen={props.defaultOpen}
      className={cn('col-span-full', props.className)}
      header={({ open, toggle }) => (
        <button
          type="button"
          onClick={toggle}
          className="text-m flex h-[50px] w-full cursor-pointer items-center justify-between rounded-lg border-1 border-dashed border-gray-300 px-3 text-left font-lexend font-normal text-gray-500 "
        >
          {props.buttonTitle ?? t('forms.avatars.selectAvatars')}
          <PiCaretDownBold
            className={cn(
              'h-5 w-5 -rotate-90 transform transition-transform duration-300 rtl:rotate-90',
              open && '-rotate-0 rtl:rotate-0'
            )}
          />
        </button>
      )}
    >
      <div className="flex flex-wrap gap-4 py-5">
        {props.isLoading ? (
          Array.from({ length: props.loadingCount ?? 10 }).map((_, idx) => (
            <Skeleton key={idx} className="h-40 w-40 rounded-md shadow-md" />
          ))
        ) : (
          <>
            {!props.avatars.length ? (
              <div className="flex h-full w-full items-center justify-center">
                <Empty text="Kein Avatar gefunden."></Empty>
              </div>
            ) : (
              props.avatars.map((image) => {
                return (
                  <figure
                    key={image.id}
                    onClick={() => handleOnSelect(image)}
                    className="group relative h-40 w-40 cursor-pointer rounded-md bg-gray-50"
                  >
                    <MediaPreview name={image.file_name} url={image.url} />
                    {image.id === selected?.id && (
                      <button
                        type="button"
                        className="absolute right-0 top-0 rounded-full bg-primary p-1.5 transition duration-300"
                      >
                        <PiCheckBold className="text-white" />
                      </button>
                    )}
                  </figure>
                );
              })
            )}
          </>
        )}
      </div>
    </Collapse>
  );
};

export default FeaturedAvatars;
