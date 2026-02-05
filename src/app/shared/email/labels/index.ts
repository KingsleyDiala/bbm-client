/**
 * Email Labels Components
 *
 * This module provides all components for managing email labels:
 * - LabelDot: Colored dot indicator
 * - LabelColorPicker: Color selection grid
 * - LabelForm: Create/edit label form
 * - LabelList: Sidebar label list with context menu
 * - LabelManager: Full labels management modal
 * - AddLabelModal: Quick add label form
 * - AssignLabelsModal: Assign labels to email
 */

export { LabelDot } from './label-dot';
export type { LabelDotProps, LabelDotSize } from './label-dot';

export { LabelColorPicker, LabelColorPickerCompact } from './label-color-picker';
export type { LabelColorPickerProps } from './label-color-picker';

export { LabelForm } from './label-form';
export type { LabelFormProps, LabelFormValues } from './label-form';

export { LabelList } from './label-list';
export type { LabelListProps, LabelListItemProps } from './label-list';

export { LabelManager } from './label-manager';
export type { LabelManagerProps } from './label-manager';

export { AddLabelModal } from './add-label-modal';
export type { AddLabelModalProps } from './add-label-modal';

export { AssignLabelsModal } from './assign-labels-modal';
export type { AssignLabelsModalProps } from './assign-labels-modal';
