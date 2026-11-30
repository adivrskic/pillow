import { Accordion, type AccordionProps } from '../../index.ts';

export function Playground(props: Partial<AccordionProps>) {
  return (
    <Accordion
      items={[
        { title: 'What does the light angle change?', content: 'Where every shadow falls and where every highlight sits, on all components at once.', open: true },
        { title: 'Does it work on a dark background?', content: 'Yes. Give the theme a dark base and the text, shadows and scheme follow it.' },
        { title: 'Can I use it without React?', content: 'The stylesheet, the theme functions and the contour engine work on their own.' },
      ]}
      {...props}
    />
  );
}

/** Flat sections, for a list of questions. */
export function Flat() {
  return (
    <Accordion
      items={[
        { title: 'When do refunds arrive?', content: 'Within five working days, on the card you paid with.' },
        { title: 'Can I change the address?', content: 'Until the order leaves the warehouse, from the order page.' },
      ]}
    />
  );
}
