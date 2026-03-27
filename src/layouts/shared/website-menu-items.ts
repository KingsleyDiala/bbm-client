import { routes } from '@/config/routes';
import { IconType } from 'react-icons/lib';
import {
  PiFileText,
  PiQuestion,
  PiChatCircleText,
  PiTrophy,
  PiCalendar,
  PiScales,
  PiUsersThree,
  PiUserPlus,
  PiEnvelope,
  PiGear,
} from 'react-icons/pi';

export interface WebsiteMenuItemDef {
  /** Translation key suffix under 'website.*' namespace */
  translationKey: string;
  /** Route path */
  href: string;
  /** Icon component reference */
  icon: IconType;
}

/**
 * Shared website submenu item definitions.
 * Used across all layout variants to avoid duplication.
 */
export const WEBSITE_MENU_ITEMS: WebsiteMenuItemDef[] = [
  { translationKey: 'website.content', href: routes.website.content, icon: PiFileText },
  { translationKey: 'website.faqs', href: routes.website.faqs, icon: PiQuestion },
  { translationKey: 'website.testimonials', href: routes.website.testimonials, icon: PiChatCircleText },
  { translationKey: 'website.successStories', href: routes.website.successStories, icon: PiTrophy },
  { translationKey: 'website.theorySchedule', href: routes.website.theorySchedule, icon: PiCalendar },
  { translationKey: 'website.legal', href: routes.website.legal, icon: PiScales },
  { translationKey: 'website.teamMembers', href: routes.website.teamMembers, icon: PiUsersThree },
  { translationKey: 'website.leads', href: routes.website.leads, icon: PiUserPlus },
  { translationKey: 'website.contactSubmissions', href: routes.website.contactSubmissions, icon: PiEnvelope },
  { translationKey: 'website.settings', href: routes.website.settings, icon: PiGear },
];
