import en from './en.js';
import ru from './ru.js';
import data from '../data/portfolio.json' with { type: 'json' };
import home from '../data/home.json' with { type: 'json' };
import { profile } from '../content.js';
import { publicCaseOrder, projectFilters } from '../catalog-layout.js';

export const locales = { en, ru };
export const languageCodes = Object.keys(locales);
export const siteBase = '/portfolio/';
export const localizedPath = (lang, route = '') => siteBase + (lang === 'en' ? '' : lang + '/') + route;

export function projectCount(count, lang) {
  const form = new Intl.PluralRules(lang).select(count);
  const copies = locales[lang].client.projectsShown;
  return (copies[form] || copies.other).replace('{count}', count);
}

export function getContent(lang) {
  const t = locales[lang];
  if (!t) throw new Error(`Unsupported language: ${lang}`);
  const records = localize(data.records, lang).map(record => ({
    ...record, categoryLabel: t.categories[record.category]
  }));
  const cases = new Map(localize(data.cases, lang).map(project => [project.slug, project]));
  const projects = publicCaseOrder.map(slug => {
    const project = cases.get(slug);
    const works = project.recordIds.map(id => records.find(record => record.id === id));
    const coverRecord = works.find(record => record.id === project.coverRecordId) || works[0];
    const filters = projectFilters(slug);
    const primary = project.primaryFilter || filters[0];
    return { ...project, coverRecord, cover: coverRecord.images[coverRecord.coverImageIndex || 0],
      records: works.filter(record => !record.caseOnly), identityRecords: works.filter(record => record.caseOnly),
      filters, primary, categoryLabel: t.catalog.directions[primary] };
  });
  const homeGroups = localize(home.groups, lang).map(group => ({
    ...group,
    records: group.anchors.flatMap((anchor, index) => {
      const record = records.find(record => record.anchor === anchor);
      if (group.previewImages) return group.previewImages.map((imageIndex, position) => ({
        ...record, images:[record.images[imageIndex]], title:group.previewTitles[position],
        categoryLabel:record.title, previewId:record.id+':'+imageIndex, linkAnchor:record.images[imageIndex].anchor
      }));
      const imageIndex = group.previewImagesByAnchor?.[anchor];
      return [{
        ...record, caseLink:group.caseLinks, title:group.previewTitles?.[index] || record.title,
        categoryLabel:group.previewLabels?.[index] || record.categoryLabel,
        ...(imageIndex === undefined ? {} : { images:[record.images[imageIndex]],coverImageIndex:0 })
      }];
    })
  }));
  const collage = home.collage.map(item => {
    const record = records.find(record => record.anchor === item.anchor);
    return { ...item, record, image: record.images[item.image] };
  });
  const hidden = [...cases.keys()].filter(slug => !publicCaseOrder.includes(slug));
  return { t, profile:{ ...profile,name:t.name }, projects, hidden, homeGroups, collage };
}

function localize(value, lang) {
  if (Array.isArray(value)) return value.map(item => localize(item, lang));
  if (value && typeof value === 'object') {
    if ('en' in value && 'ru' in value) return value[lang];
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item, lang)]));
  }
  return value;
}
