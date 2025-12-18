import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerBody,
  DrawerFooter,
  DrawerProps,
} from '@heroui/react';
import { Button } from '@/components/ui/button';
import { useTheme } from 'next-themes';

/**
 * DrawerComponent is a reusable component that renders a customizable drawer using the @heroui/react library.
 *
 * @component
 * @param {IDrawerComponent} props - The properties for the DrawerComponent.
 * @param {boolean} props.isOpen - Determines if the drawer is open.
 * @param {() => void} props.onOpen - Callback function to handle drawer open event.
 * @param {() => void} props.onClose - Callback function to handle drawer close event.
 * @param {() => void} props.onOpenChange - Callback function to handle drawer open state change.
 * @param {string} [props.title] - Optional title for the drawer.
 * @param {React.ReactNode} [props.bodyContent] - Optional content for the body of the drawer.
 * @param {Array<{color?: 'danger' | 'default' | 'primary' | 'secondary' | 'success' | 'warning' | undefined, variant?: 'shadow' | 'light' | 'solid' | 'bordered' | 'flat' | 'faded' | 'ghost' | undefined, onClick: () => void, text: string}>} [props.footerActionButtons] - Optional array of action buttons to be displayed in the footer of the drawer.
 * @param {'xs' | 'sm' | 'md' | 'lg' | 'xl' | '2xl' | '3xl' | '4xl' | '5xl' | 'full'} props.size - Size of the drawer.
 *
 * @returns {JSX.Element} The rendered DrawerComponent.
 */

interface IDrawerComponent extends Omit<DrawerProps, 'children'> {
  isOpen: boolean;
  onClose: () => void;
  header?: React.ReactNode;
  onOpenChange: () => void;
  bodyContent?: React.ReactNode;
  footerActionButtons?: {
    color?:
      | 'danger'
      | 'primary'
      | 'secondary'
      | 'success'
      | 'warning'
      | 'DEFAULT'
      | 'info'
      | undefined;
    onClick: () => void;
    text: string;
    type?: 'button' | 'submit' | 'reset' | undefined;
    variant?: 'solid' | 'flat' | 'text' | 'outline' | undefined;
    className?: string;
    isDisabled?: boolean;
    isLoading?: boolean;
  }[];
}
const DrawerComponent: React.FC<IDrawerComponent> = ({
  bodyContent,
  footerActionButtons,
  classNames,
  backdrop,
  ...props
}) => {
  const { resolvedTheme } = useTheme();
  const effectiveBackdrop =
    backdrop ?? (resolvedTheme === 'dark' ? 'blur' : 'opaque');

  return (
    <>
      <Drawer
        {...props}
        size={props.size}
        onClose={props.onClose}
        isOpen={props.isOpen}
        onOpenChange={props.onOpenChange}
        backdrop={effectiveBackdrop}
        classNames={{
          ...classNames,
          ...(effectiveBackdrop === 'opaque' && {
            backdrop:
              'bg-gradient-to-t from-zinc-900 to-zinc-900/10 backdrop-opacity-20',
          }),
          ...(effectiveBackdrop === 'blur' && {
            backdrop: 'dark:bg-[#292f46]/50 dark:backdrop-opacity-40',
          }),
        }}
      >
        <DrawerContent>
          <>
            {props.header && (
              <DrawerHeader className="border-b-1 border-gray-200">
                {props.header}
              </DrawerHeader>
            )}
            {bodyContent && <DrawerBody>{bodyContent}</DrawerBody>}
            {footerActionButtons && (
              <DrawerFooter className="border-t-1 border-gray-200">
                {footerActionButtons.map((button, index) => {
                  return (
                    <Button
                      key={index}
                      color={button.color}
                      onClick={button.onClick}
                      type={button.type}
                      variant={button.variant}
                      className={button.className}
                      disabled={button.isDisabled}
                      isLoading={button.isLoading}
                    >
                      {button.text}
                    </Button>
                  );
                })}
              </DrawerFooter>
            )}
          </>
        </DrawerContent>
      </Drawer>
    </>
  );
};

export default DrawerComponent;
