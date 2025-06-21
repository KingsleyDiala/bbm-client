import { create } from 'zustand';
import { TStudent, TTaxRate } from '../types';
import { TClass } from '@/data/api/helper/fahrschule/class';
import { TPriceListEntryType } from '@/data/api/helper/fahrschule/finSuite/price-list-products';

interface PriceListStoreState {
  priceLists: TPriceList[];
  priceListItems: TPriceListItem[];
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setPriceLists: (priceLists: TPriceList[]) => void;
  setPriceListItems: (priceListItems: TPriceListItem[]) => void;
  addPriceList: (priceList: TPriceList) => void;
  addPriceListItem: (priceListItem: TPriceListItem) => void;
  removePriceLists: (ids: string[]) => void;
  removePriceListItems: (ids: string[]) => void;
  updatePriceList: (priceList: TPriceList) => void;
  updatePriceListItem: (priceListItem: TPriceListItem) => void;
  getPriceListById: (id: string) => TPriceList | undefined;
  getPriceListItemById: (id: string) => TPriceListItem | undefined;
}

const usePriceListStore = create<PriceListStoreState>((set, get) => ({
  priceLists: [],
  priceListItems: [],
  isLoading: false,
  error: null,

  setError: (error) => set({ error }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setPriceLists: (priceLists) => set({ priceLists }),
  setPriceListItems: (priceListItems) => set({ priceListItems }),
  addPriceList: (priceList) =>
    set((state) => ({
      priceLists: [priceList, ...state.priceLists],
    })),
  addPriceListItem: (priceListItem) =>
    set((state) => ({
      priceListItems: [priceListItem, ...state.priceListItems],
    })),
  removePriceLists: (ids) =>
    set((state) => ({
      priceLists: state.priceLists.filter(
        (priceList) => !ids.includes(priceList.id)
      ),
    })),
  removePriceListItems: (ids) =>
    set((state) => ({
      priceLists: state.priceLists.filter(
        (priceList) => !ids.includes(priceList.id)
      ),
    })),

  updatePriceList: (priceList) =>
    set((state) => ({
      priceLists: state.priceLists.map((pl) =>
        pl.id === priceList.id ? { ...pl, ...priceList } : pl
      ),
    })),
  updatePriceListItem: (priceListItem) =>
    set((state) => ({
      priceListItems: state.priceListItems.map((pl) =>
        pl.id === priceListItem.id ? { ...pl, ...priceListItem } : pl
      ),
    })),

  getPriceListById: (id) => {
    const { priceLists } = get();
    return priceLists.find((pl) => pl.id === id);
  },
  getPriceListItemById: (id) => {
    const { priceListItems } = get();
    return priceListItems.find((pl) => pl.id === id);
  },
}));

export default usePriceListStore;

export type TPriceList = {
  id: string;
  name: string;
  is_standard?: boolean;
  items: TPriceListItem[];
  students: TStudent[];
  archived_at?: Date | null;
  deleted_at?: String | null;
  created_at: Date;
  _count?: { students: number; items: number };
};

export type TPriceListItem = {
  id: string;
  class: TClass;
  entry_type: TPriceListEntryType;
  description: string;
  main_class_price: number;
  additional_class_price: number;
  upgrade_price: number;
  tax_rate: TTaxRate;
  status?: string;
  archived_at?: Date | null;
  deleted_at?: Date | null;
  created_at: Date;
  price_list_id: string; // Foreign key linking to PriceList model
  print_contract: boolean;
  price_List: TPriceList;
};
