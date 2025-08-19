'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { PiHouseLineBold } from 'react-icons/pi';
import NotFoundImg from '@public/not-found.png';
import Logo from '@/components/logo';
import { usePagesTranslation } from '@/hooks/use-enhanced-translation';

export default function NotFound() {
  const { t } = usePagesTranslation();

  return (
    <div className="flex min-h-screen flex-col bg-[#F8FAFC]">
      <div className="sticky top-0 z-40 flex justify-center py-5 backdrop-blur-lg lg:backdrop-blur-none xl:py-10">
        <Link href="/">
          <Logo className="max-w-[200px]" />
        </Link>
      </div>

      <div className="flex grow items-center px-6 xl:px-10">
        <div className="mx-auto text-center">
          <Image
            src={NotFoundImg}
            alt="not found"
            className="mx-auto mb-8 aspect-[360/326] max-w-[256px] xs:max-w-[370px] lg:mb-12 2xl:mb-16"
          />
          <h1 className="text-[22px] font-bold !text-gray-500 lg:text-3xl">
            {t('notFound.title')}
          </h1>

          <Link href={'/'}>
            <Button
              tag="span"
              size="xl"
              color="primary"
              className="mt-8 h-12 px-4 xl:h-14 xl:px-6"
            >
              <PiHouseLineBold className="mr-1.5 text-lg" />
              {t('notFound.backToHome')}
            </Button>
          </Link>
        </div>
      </div>
      {/* <SocialItems /> */}
    </div>
  );
}
