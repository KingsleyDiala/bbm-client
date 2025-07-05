import { Metadata } from 'next';
import logoImg from '@public/logo.svg';
import { LAYOUT_OPTIONS } from '@/config/enums';
import { OpenGraph } from 'next/dist/lib/metadata/types/opengraph-types';
import logoIconImg from '@public/logo/BA Logo.png';

enum MODE {
  DARK = 'dark',
  LIGHT = 'light',
  SYSTEM = 'system',
}

export const siteConfig = {
  title: 'BABM - BA Business Manager Dashboard',
  description: `Bildungsakademie Business Manager is the all in one admin dashboard for full business management from business website to accounting to Driving school etc..`,
  logo: logoImg,
  icon: logoIconImg,
  mode: MODE.SYSTEM,
  layout: LAYOUT_OPTIONS.BERYLLIUM,
  // TODO: favicon
};

export const metaObject = (
  title?: string,
  openGraph?: OpenGraph,
  description: string = siteConfig.description
): Metadata => {
  return {
    title: title ? `${title} - BA Business Manager` : siteConfig.title,
    description,
    openGraph: openGraph ?? {
      title: title ? `${title} - BA Business Manager` : title,
      description,
      url: 'https://babm-client.vercel.app',
      siteName: 'BA Business Manager', // https://developers.google.com/search/docs/appearance/site-names
      // images: {
      //   url: 'https://s3.amazonaws.com/redqteam.com/isomorphic-furyroad/itemdep/isobanner.png',
      //   width: 1200,
      //   height: 630,
      // },
      locale: 'en_US',
      type: 'website',
    },
  };
};
