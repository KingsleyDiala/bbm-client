import { create } from "zustand";

interface CountiesState {
  countries: string[];
  isLoaded: boolean;
  error: string;
  setIsLoading: (isLoaded: boolean) => void;
  setError: (error: string | unknown) => void;
  setCountries: (countries: string[]) => void;
}


const useCountriesStore = create<CountiesState>((set) => ({
  countries: [],
  isLoaded: false,
  error: "",
  setIsLoading: (isLoaded) => set(() => ({ isLoaded })),
  setError: (error) => set({error: error as string}),
  setCountries: (countries) => set(() => ({ countries })),
}));


export default useCountriesStore;