import SuccessStoriesView from '@/app/shared/website/success-stories/success-stories-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Website Erfolgsgeschichten'),
};

export default function SuccessStoriesPage() {
  return <SuccessStoriesView />;
}
