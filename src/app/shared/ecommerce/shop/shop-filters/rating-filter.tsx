'use client';

import { useEffect, useState } from 'react';
import { Title } from '@/components/ui/text';
import CheckboxComponent from '@/components/ui/checkbox-component';
import { PiStar, PiStarFill } from 'react-icons/pi';
import { ratingData } from './filter-utils';

// get rating calculation
function getRating(rating: number) {
  return (
    <div className="flex items-center">
      {[...new Array(5)].map((_, index) => {
        return index < rating ? (
          <PiStarFill className="w-4 fill-orange text-orange" key={index} />
        ) : (
          <PiStar className="w-4 fill-gray-300 text-gray-500" key={index} />
        );
      })}
    </div>
  );
}

// Color rating component
export default function RatingFilter({
  state,
  applyFilter,
}: {
  state: any;
  applyFilter: (query: string, value: any) => void;
}) {
  const [values, setValues] = useState<string[]>([]);

  useEffect(() => {
    if (state.ratings.length && typeof state.ratings === 'string')
      setValues(state.ratings.split(','));
  }, [state.ratings]);

  useEffect(() => {
    if (values.length) applyFilter('ratings', values);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [values]);

  return (
    <div className="block">
      <Title as="h6" className="font-semibold">
        Rating
      </Title>
      <div className="flex flex-col space-y-3.5 pt-5">
        {ratingData?.map((item: any) => (
          <div
            key={`${item.name}-key-${item.id}`}
            className="flex items-center justify-between"
          >
            <CheckboxComponent
              label=""
              checked={values.includes(item.id.toString())}
              value={values.includes(item.id.toString())}
              onChange={(checked: boolean) => {
                if (checked) {
                  setValues([...values, item.id.toString()]);
                } else {
                  setValues(values.filter((v) => v !== item.id.toString()));
                }
              }}
            />
            <div className="ms-2 flex flex-1 items-center justify-between">
              {getRating(item.id)}
              <span className="text-xs opacity-80">({item.products})</span>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
