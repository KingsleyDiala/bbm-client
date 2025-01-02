import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';

const useModalState = (queryKey: string) => {
  const searchParams = useSearchParams();
  const [isOpen, setIsOpen] = useState(false);

  useEffect(() => {
    setIsOpen(searchParams.get(queryKey) === 'true');
  }, [searchParams, queryKey]);

  return isOpen;
};

export default useModalState;
