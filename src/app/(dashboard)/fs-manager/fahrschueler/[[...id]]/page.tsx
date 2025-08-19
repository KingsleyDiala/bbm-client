import dynamic from 'next/dynamic';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Daten der Schüler'),
};

// Dynamically import the page wrapper
const PageWrapper = dynamic(() => import('./page-wrapper'), { ssr: false });

export default function FahrschuelerPage() {
  return <PageWrapper />;
}
