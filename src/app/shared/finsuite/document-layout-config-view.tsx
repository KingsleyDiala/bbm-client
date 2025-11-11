'use client';

import { useCommonTranslation } from '@/hooks/use-translation';
import HorizontalFormBlockWrapper from './horiozontal-block';
import DocumentLayoutConfigFormView from './document-layout-config/form-view';

interface DocumentLayoutConfigViewProps {
  className?: string;
}

const DocumentLayoutConfigView = ({
  className,
}: DocumentLayoutConfigViewProps) => {
  const { t } = useCommonTranslation();

  return (
    <div className={className}>
      <HorizontalFormBlockWrapper
        title={t('navigation.finSuite.documentConfig')}
        description={t('navigation.finSuite.documentConfigDescription')}
        childrenWrapperClassName="@3xl:grid-cols-1"
      >
        <DocumentLayoutConfigFormView />
      </HorizontalFormBlockWrapper>
    </div>
  );
};

export default DocumentLayoutConfigView;
