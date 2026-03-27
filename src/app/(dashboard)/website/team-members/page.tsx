import WebsiteTeamMembersView from '@/app/shared/website/team-members/team-members-view';
import { metaObject } from '@/config/site.config';

export const metadata = {
  ...metaObject('Website Team-Mitglieder'),
};

export default function WebsiteTeamMembersPage() {
  return <WebsiteTeamMembersView />;
}
