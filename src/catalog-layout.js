import rows from './data/catalog-order.json' with { type: 'json' };

export const catalogRows = rows;
export const publicCaseOrder = rows.All.flat();

export function projectFilters(slug) {
  return Object.keys(rows).filter(filter => filter !== 'All' && rows[filter].some(row => row.includes(slug)));
}
