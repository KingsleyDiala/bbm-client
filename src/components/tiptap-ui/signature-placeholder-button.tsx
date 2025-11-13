'use client';

import * as React from 'react';
import type { Editor } from '@tiptap/react';
import { useTranslations } from 'next-intl';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/tiptap-ui-primitive/dropdown-menu';
import { Button } from '@/components/tiptap-ui-primitive/button';
import { PiPenNib } from 'react-icons/pi';
import { ChevronDownIcon } from '@/components/tiptap-icons/chevron-down-icon';

interface SignaturePlaceholderButtonProps {
  editor: Editor | null;
}

export const SignaturePlaceholderButton: React.FC<
  SignaturePlaceholderButtonProps
> = ({ editor }) => {
  const t = useTranslations('common');
  const [isOpen, setIsOpen] = React.useState(false);

  if (!editor) {
    return null;
  }

  const insertSignature = (
    type: 'student' | 'instructor' | 'guardian' | 'parent' | 'drivingSchool'
  ) => {
    // Don't pass label - let it fall back to German default in the node view
    editor
      .chain()
      .focus()
      .setSignaturePlaceholder({
        type,
        width: 150,
        height: 75,
        // label is intentionally omitted to always use German default
      })
      .run();
    setIsOpen(false);
  };

  const signatureTypes = [
    {
      type: 'student' as const,
      label: t('signature.labels.student') || 'Unterschrift Fahrschüler/in',
    },
    {
      type: 'instructor' as const,
      label: t('signature.labels.instructor') || 'Unterschrift Fahrlehrer/in',
    },
    {
      type: 'guardian' as const,
      label:
        t('signature.labels.guardian') ||
        'Unterschrift Erziehungsberechtigte/r',
    },
    {
      type: 'parent' as const,
      label: t('signature.labels.parent') || 'Unterschrift Elternteil',
    },
    {
      type: 'drivingSchool' as const,
      label: t('signature.labels.drivingSchool') || 'Unterschrift Fahrschule',
    },
  ];

  return (
    <DropdownMenu modal open={isOpen} onOpenChange={setIsOpen}>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          data-style="ghost"
          role="button"
          tabIndex={-1}
          aria-label={
            t('signature.insertPlaceholder') ||
            'Unterschriftsplatzhalter einfügen'
          }
          tooltip={
            t('signature.insertPlaceholder') ||
            'Unterschriftsplatzhalter einfügen'
          }
        >
          <PiPenNib className="tiptap-button-icon" />
          <ChevronDownIcon className="tiptap-button-dropdown-small" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-64">
        {signatureTypes.map((sig) => (
          <DropdownMenuItem
            key={sig.type}
            onClick={() => insertSignature(sig.type)}
            className="cursor-pointer"
          >
            <span className="flex-1">{sig.label}</span>
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
