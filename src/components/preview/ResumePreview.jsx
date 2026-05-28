import { forwardRef } from 'react';
import ExecutiveTemplate from './ExecutiveTemplate';
import ModernTemplate    from './ModernTemplate';
import MinimalTemplate   from './MinimalTemplate';

const TEMPLATES = {
  executive: ExecutiveTemplate,
  modern:    ModernTemplate,
  minimal:   MinimalTemplate,
};

const ResumePreview = forwardRef(function ResumePreview({ data, config, scale = 1 }, ref) {
  const Template = TEMPLATES[config?.template] || ModernTemplate;

  return (
    <div
      style={{
        transform: `scale(${scale})`,
        transformOrigin: 'top center',
        width: '210mm',
        transition: 'transform 0.2s ease',
      }}
    >
      <Template ref={ref} data={data} config={config} />
    </div>
  );
});

export default ResumePreview;
