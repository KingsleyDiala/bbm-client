export interface CountryInfo {
  name: {
    common: string;
    official: string;
    nativeName: {
      deu: {
        official: string;
        common: string;
      };
    };
  };
  tld: string[];
  cca2: string;
  ccn3: string;
  cca3: string;
  cioc: string;
  independent: boolean;
  status: string;
  unMember: boolean;
  currencies: {
    EUR: {
      name: string;
      symbol: string;
    };
  };
  idd: {
    root: string;
    suffixes: string[];
  };
  capital: string[];
  altSpellings: string[];
  region: string;
  subregion: string;
  languages: {
    deu: string;
  };
  translations: {
    ara: {
      official: string;
      common: string;
    };
    deu: {
      official: string;
      common: string;
    };
    // Add other translations as needed
  };
  latlng: number[];
  landlocked: boolean;
  borders: string[];
  area: number;
  demonyms: {
    eng: {
      f: string;
      m: string;
    };
    fra: {
      f: string;
      m: string;
    };
    // Add other demonyms as needed
  };
  flag: string;
  maps: {
    googleMaps: string;
    openStreetMaps: string;
  };
  population: number;
  gini: {
    2016: number;
  };
  fifa: string;
  car: {
    signs: string[];
    side: string;
  };
  timezones: string[];
  continents: string[];
  flags: {
    png: string;
    svg: string;
    alt: string;
  };
  coatOfArms: {
    png: string;
    svg: string;
  };
  startOfWeek: string;
  capitalInfo: {
    latlng: number[];
  };
  postalCode: {
    format: string;
    regex: string;
  };
}

type MatchCode = {
  address_number: string;
  street: string;
  postcode: string;
  place: string;
  region: string;
  locality: string;
  country: string;
  confidence: string;
};

type Context = {
  id: string;
  mapbox_id: string;
  text_de: string;
  text: string;
  wikidata?: string;
  language_de?: string;
  language?: string;
  short_code?: string;
};

type Metadata = {
  iso_3166_2: string;
  iso_3166_1: string;
};

type ExternalIds = {
  carmen: string;
  federated: string;
};

export type AddressData = {
  accuracy: string;
  mapbox_id: string;
  match_code: MatchCode;
  place_type: string[];
  place_name: string;
  address_number: string;
  street: string;
  context: Context[];
  id: string;
  external_ids: ExternalIds;
  feature_name: string;
  matching_name: string;
  description: string;
  metadata: Metadata;
  language: string;
  maki: string;
  postcode: string;
  locality: string;
  place: string;
  district: string;
  region: string;
  region_code: string;
  country: string;
  country_code: string;
  full_address: string;
  address_line1: string;
  address_line2: string;
  address_line3: string;
  address_level1: string;
  address_level2: string;
  address_level3: string;
};
