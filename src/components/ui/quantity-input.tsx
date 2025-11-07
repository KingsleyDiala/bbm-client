import React, { useState } from 'react';
import { PiMinusBold, PiPlusBold } from 'react-icons/pi';
import { Input } from '@/components/ui/input';
import { ActionIcon } from '@/components/ui/action-icon';

export default function QuantityInput({
  name,
  error,
  onChange,
  defaultValue,
  label,
  min = 1,
  onBlur,
  isDisabled,
  minDecrement = 1,
  incrementBy = 1,
}: {
  name?: string;
  label?: string;
  error?: string;
  onChange?: (value: number) => void;
  defaultValue?: number;
  min?: number;
  onBlur?: React.FocusEventHandler<HTMLInputElement> | undefined;
  isDisabled?: boolean;
  minDecrement?: number;
  incrementBy?: number;
}) {
  const [value, setValue] = useState(defaultValue ?? minDecrement);
  const [inputValue, setInputValue] = useState<string | number>(value);

  // Sync value with defaultValue changes (controlled component behavior)
  React.useEffect(() => {
    if (defaultValue !== undefined && defaultValue !== value) {
      setValue(defaultValue);
      setInputValue(defaultValue);
      onChange?.(defaultValue);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValue]);

  function handleIncrement() {
    const newValue = value + incrementBy;
    setValue(newValue);
    setInputValue(newValue);
    onChange?.(newValue);
  }

  function handleDecrement() {
    const newValue = value > minDecrement ? value - incrementBy : minDecrement;
    setValue(newValue);
    setInputValue(newValue);
    onChange?.(newValue);
  }

  function handleOnChange(inputValue: string) {
    // Allow the input to be empty while typing
    if (inputValue === '') {
      setInputValue('');
      return;
    }

    const numericValue = Number(inputValue);
    // If the input is not a valid number, do nothing
    if (isNaN(numericValue)) {
      return;
    }

    // Update the state with the new numeric value
    setValue(numericValue);
    setInputValue(numericValue);
    onChange?.(numericValue);
  }

  function handleOnBlur(event: React.FocusEvent<HTMLInputElement>) {
    // If the input is empty or invalid on blur, reset to minDecrement
    if (inputValue === '' || isNaN(Number(inputValue))) {
      setValue(minDecrement);
      setInputValue(minDecrement);
      onChange?.(minDecrement);
    } else {
      // Ensure the value is not below minDecrement on blur
      const numericValue = Number(inputValue);
      const newValue =
        numericValue < minDecrement ? minDecrement : numericValue;
      setValue(newValue);
      setInputValue(newValue);
      onChange?.(newValue);
    }

    // Call the onBlur prop if provided, passing the event
    onBlur?.(event);
  }

  return (
    <Input
      label={label}
      type="number"
      min={min}
      color="primary"
      name={name}
      disabled={isDisabled}
      onBlur={handleOnBlur}
      value={inputValue}
      placeholder="1"
      onChange={(e) => handleOnChange(e.target.value)}
      suffix={
        <>
          <ActionIcon
            title="Decrement"
            disabled={isDisabled}
            size="sm"
            variant="outline"
            className="scale-90 shadow-sm"
            onClick={handleDecrement}
          >
            <PiMinusBold className="h-3.5 w-3.5" strokeWidth={2} />
          </ActionIcon>
          <ActionIcon
            title="Increment"
            disabled={isDisabled}
            size="sm"
            variant="outline"
            className="scale-90 shadow-sm"
            onClick={handleIncrement}
          >
            <PiPlusBold className="h-3.5 w-3.5" strokeWidth={2} />
          </ActionIcon>
        </>
      }
      suffixClassName="flex gap-1 items-center -me-2"
      error={error}
    />
  );
}
