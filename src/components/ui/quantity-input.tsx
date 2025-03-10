import React from 'react';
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
}: {
  name?: string;
  label?: string;
  error?: string;
  onChange?: (value: number) => void;
  defaultValue?: number;
  min?: number;
  onBlur?: React.FocusEventHandler<HTMLInputElement> | undefined;
  isDisabled?: boolean;
}) {
  const [value, setValue] = React.useState(defaultValue ?? 1);

  function handleIncrement() {
    let newValue = value + 1;
    setValue(newValue);
    onChange && onChange(newValue);
  }

  function handleDecrement() {
    let newValue = value > 1 ? value - 1 : 1;
    setValue(newValue);
    onChange && onChange(newValue);
  }

  function handleOnChange(inputValue: number) {
    setValue(Number(inputValue));
    onChange && onChange(inputValue);
  }

  React.useEffect(() => {
    setValue(defaultValue ?? 1);
    onChange && onChange(defaultValue ?? 1);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [defaultValue]);

  return (
    <Input
      label={label}
      type="number"
      min={min}
      name={name}
      disabled={isDisabled}
      onBlur={onBlur}
      value={value}
      placeholder="1"
      onChange={(e) => handleOnChange(Number(e.target.value))}
      suffix={
        <>
          <ActionIcon
            title="Dekrement"
            disabled={isDisabled}
            size="sm"
            variant="outline"
            className="scale-90 shadow-sm"
            onClick={() => handleDecrement()}
          >
            <PiMinusBold className="h-3.5 w-3.5" strokeWidth={2} />
          </ActionIcon>
          <ActionIcon
            title="Inkrement"
            disabled={isDisabled}
            size="sm"
            variant="outline"
            className="scale-90 shadow-sm"
            onClick={() => handleIncrement()}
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
