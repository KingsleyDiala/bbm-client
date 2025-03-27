import { useState, useEffect, useCallback } from 'react';

/**
 * Retrieves the initial disclosure state from localStorage.
 *
 * @param localStorageKey - The key used to store the disclosure state in localStorage.
 * @param disclosureName - The name of the disclosure to retrieve the state for.
 * @param defaultValue - The default value to use if the disclosureName doesn't exist in localStorage.
 * @returns The initial disclosure state object.
 */
const getInitialDisclosureState = (
  localStorageKey: string,
  disclosureName: string,
  defaultValue?: boolean
) => {
  try {
    const savedState = localStorage.getItem(localStorageKey);
    const parsedState = savedState
      ? (JSON.parse(savedState) as Record<string, boolean>)
      : {};

    if (parsedState[disclosureName] === undefined) {
      return { ...parsedState, [disclosureName]: defaultValue ?? true };
    }

    return parsedState;
  } catch (error) {
    console.error('Error parsing localStorage data:', error);
    return { [disclosureName]: defaultValue ?? false };
  }
};

/**
 * Custom hook to manage the disclosure state.
 *
 * @param localStorageKey - The key used to store the disclosure state in localStorage.
 * @param disclosureName - The name of the disclosure to manage the state for.
 * @param defaultValue - The default value to use if the disclosureName doesn't exist in localStorage.
 * @returns An object containing the current disclosure state and a function to toggle the disclosure state.
 */
export const useDisclosureState = (
  localStorageKey: string,
  disclosureName: string,
  defaultValue?: boolean
) => {
  const [disclosureState, setDisclosureState] = useState<
    Record<string, boolean>
  >(() =>
    getInitialDisclosureState(localStorageKey, disclosureName, defaultValue)
  );

  const isOpen = disclosureState[disclosureName];

  const toggleDisclosure = useCallback(() => {
    setDisclosureState((prevState) => {
      const existingState = (() => {
        try {
          const savedState = localStorage.getItem(localStorageKey);
          return savedState
            ? (JSON.parse(savedState) as Record<string, boolean>)
            : {};
        } catch (error) {
          console.error('Error reading localStorage data:', error);
          return {};
        }
      })();

      const newState = {
        ...existingState,
        [disclosureName]: !prevState[disclosureName],
      };

      try {
        localStorage.setItem(localStorageKey, JSON.stringify(newState));
      } catch (error) {
        console.error('Error saving to localStorage:', error);
      }

      return newState;
    });
  }, [disclosureName, localStorageKey]);

  useEffect(() => {
    const savedState = localStorage.getItem(localStorageKey);
    if (savedState) {
      try {
        const parsedState = JSON.parse(savedState) as Record<string, boolean>;
        if (
          parsedState[disclosureName] !== undefined &&
          parsedState[disclosureName] !== disclosureState[disclosureName]
        ) {
          setDisclosureState(parsedState);
        }
      } catch (error) {
        console.error('Error parsing localStorage data:', error);
      }
    }
  }, [disclosureName, localStorageKey, disclosureState]);

  return { isOpen, toggleDisclosure };
};
