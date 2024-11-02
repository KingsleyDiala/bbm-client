import { create } from 'zustand';
import { TStudent } from '../types';

interface PriceListStoreState {
  priceLists: TPriceList[];
  isLoading: boolean;
  error: string | null;
  setError: (error: string | null) => void;
  setIsLoading: (isLoading: boolean) => void;
  setPriceLists: (priceLists: TPriceList[]) => void;
  addPriceList: (priceList: TPriceList) => void;
  removePriceLists: (ids: number[]) => void;
  updatePriceList: (priceList: TPriceList) => void;
  getPriceListById: (id: number) => TPriceList | undefined;
}

const usePriceListStore = create<PriceListStoreState>((set, get) => ({
  priceLists: [],
  isLoading: false,
  error: null,

  setError: (error) => set({ error }),
  setIsLoading: (isLoading) => set({ isLoading }),
  setPriceLists: (priceLists) => set({ priceLists }),

  addPriceList: (priceList) =>
    set((state) => ({
      priceLists: [priceList, ...state.priceLists],
    })),

  removePriceLists: (ids) =>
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

  getPriceListById: (id) => {
    const { priceLists } = get();
    return priceLists.find((pl) => pl.id === id);
  },
}));

export default usePriceListStore;

export type TPriceList = {
  id: number;
  name: string;
  is_standard?: boolean;
  items: PriceListItem[];
  students: TStudent[];
  archived_at?: Date | null;
  deleted_at?: String | null;
  created_at: Date;
  _count?: { students: number; items: number };
};

type PriceListItem = {};
