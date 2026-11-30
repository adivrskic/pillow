import { Breadcrumbs, type BreadcrumbsProps } from '../../index.ts';

export function Playground(props: Partial<BreadcrumbsProps>) {
  return (
    <Breadcrumbs
      items={[
        { label: 'Surveys', href: '#surveys' },
        { label: 'North field', href: '#north-field' },
        { label: 'Contour map' },
      ]}
      {...props}
    />
  );
}
