'use client';

import React from 'react';
import { NodeViewWrapper } from '@tiptap/react';
import type { NodeViewProps } from '@tiptap/react';
import { MdClose } from 'react-icons/md';

const SignaturePlaceholderNodeView: React.FC<NodeViewProps> = ({
  node,
  deleteNode,
}) => {
  const { type, width, height, label } = node.attrs;

  // Default labels for different signature types (German text)
  const getDefaultLabel = (type: string): string => {
    switch (type) {
      case 'student':
        return 'Unterschrift Fahrschüler/in';
      case 'instructor':
        return 'Unterschrift Fahrlehrer/in';
      case 'guardian':
        return 'Unterschrift Erziehungsberechtigte/r';
      case 'parent':
        return 'Unterschrift Elternteil';
      case 'drivingSchool':
        return 'Unterschrift Fahrschule';
      default:
        return 'Unterschrift';
    }
  };

  // Get hint text (German)
  const getHintText = (type: string): string => {
    switch (type) {
      case 'student':
        return 'Unterschrift des Fahrschülers erforderlich';
      case 'instructor':
        return 'Unterschrift des Fahrlehrers erforderlich';
      case 'guardian':
        return 'Unterschrift des Erziehungsberechtigten erforderlich';
      case 'parent':
        return 'Unterschrift des Elternteils erforderlich';
      case 'drivingSchool':
        return 'Unterschrift der Fahrschule erforderlich';
      default:
        return 'Unterschrift erforderlich';
    }
  };

  const displayLabel = label || getDefaultLabel(type);
  const hintText = getHintText(type);

  const handleDelete = () => {
    deleteNode();
  };

  return (
    <NodeViewWrapper className="signature-placeholder-wrapper">
      <div
        className="signature-placeholder-box"
        style={{
          width: `${width}px`,
          minHeight: `${height}px`,
        }}
      >
        <button
          className="signature-placeholder-delete"
          onClick={handleDelete}
          aria-label="Remove signature placeholder"
          title="Remove signature placeholder"
          type="button"
        >
          <MdClose />
        </button>
        <div className="signature-placeholder-label">{displayLabel}</div>
        <div className="signature-placeholder-line" />
        <div className="signature-placeholder-hint">{hintText}</div>
      </div>
    </NodeViewWrapper>
  );
};

export default SignaturePlaceholderNodeView;
