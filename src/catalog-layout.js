import rows from './data/catalog-order.json' with { type: 'json' };

// Catalog rows use 18 tracks so landscape and portrait cards can share a row
// with room for their artwork. The narrow layout flows in pairs.
export const catalogOrder = rows.flat();

export function catalogLayout(records, aspectRatio) {
  const byAnchor = new Map(records.map(record => [record.anchor, record]));
  const editorialRows = rows.map(row => row.map(anchor => byAnchor.get(anchor)).filter(Boolean));
  const ranked = new Set(catalogOrder);
  const remaining = records.filter(record => !ranked.has(record.anchor));
  const allRows = [...editorialRows, ...packRows(remaining)];
  const categories = Map.groupBy(records, record => record.catalogCategory);
  const categoryRows = [...categories.values()].flatMap(packRows);
  return { all: rowColumns(allRows, aspectRatio), filtered: rowColumns(categoryRows, aspectRatio) };
}

function packRows(records) {
  const rowSize = records.length === 4 ? 2 : 3;
  const series = [];
  for (const record of records) {
    const current = series.at(-1);
    if (current?.[0].caseSlug === record.caseSlug && current.length < rowSize) {
      current.push(record);
    } else {
      series.push([record]);
    }
  }

  const packed = [];
  let row = [];
  for (const group of series) {
    if (row.length + group.length > rowSize) {
      packed.push(row);
      row = [];
    }
    row.push(...group);
  }
  if (row.length) packed.push(row);
  return packed;
}

function rowColumns(rows, aspectRatio) {
  const columns = new Map();
  for (const row of rows) {
    const ratios = row.map(aspectRatio);
    const portraits = ratios.filter(ratio => ratio < 1).length;
    const landscapes = row.length - portraits;
    const leadOnMobile = row.length === 3 && (
      row.every(record => record.caseSlug === row[0].caseSlug) ||
      row.every(record => record.catalogCategory === 'UX/UI')
    );
    const portraitRatio = portraits === row.length && row.length > 1
      ? ratios.reduce((sum, ratio) => sum + ratio, 0)
      : 0;
    let usedTracks = 0;
    let portraitWidth = 0;
    for (const [position, record] of row.entries()) {
      let span = row.length === 2 ? 9 : 6;
      if (portraits && landscapes) {
        const portrait = ratios[position] < 1;
        if (row.length === 2) span = portrait ? 6 : 12;
        else if (portraits === 1) span = portrait ? 4 : 7;
        else span = portrait ? 5 : 8;
      }
      if (portraitRatio) {
        portraitWidth += ratios[position];
        const rightEdge = Math.round(portraitWidth / portraitRatio * 18);
        span = rightEdge - usedTracks;
        usedTracks = rightEdge;
      }
      columns.set(record.anchor, {
        desktop: `${position === 0 ? 1 : 'auto'} / span ${span}`,
        mobile: position === 0 && leadOnMobile ? '1 / -1' : 'auto'
      });
    }
  }
  return columns;
}
