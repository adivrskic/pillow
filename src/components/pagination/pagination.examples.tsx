import { useState } from 'react';
import { Pagination, type PaginationProps } from '../../index.ts';

export function Playground(props: Partial<PaginationProps>) {
  return <Pagination count={12} defaultPage={5} {...props} />;
}

/** The parent can own the page. */
export function Controlled() {
  const [page, setPage] = useState(3);
  return (
    <div style={{ display: 'grid', gap: 16 }}>
      <p style={{ margin: 0 }}>Results {page * 20 - 19} to {page * 20} of 480</p>
      <Pagination label="Pages of results" count={24} page={page} onPageChange={setPage} />
    </div>
  );
}
