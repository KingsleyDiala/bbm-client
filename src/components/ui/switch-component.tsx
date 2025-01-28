import { Switch, SwitchProps } from '@heroui/react';
import { LuCheck } from 'react-icons/lu';

interface ISwitchComponent extends SwitchProps {}
const SwitchComponent: React.FC<ISwitchComponent> = (props) => {
  return (
    <Switch
      thumbIcon={({ isSelected, className }) =>
        isSelected ? <LuCheck className={className} /> : <></>
      }
      {...props}
    />
  );
};

export default SwitchComponent;
