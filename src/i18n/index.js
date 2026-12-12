import en from './en.js';
import ru from './ru.js';
import data from '../data/portfolio.json' with { type: 'json' };
import catalogOrder from '../data/catalog-order.json' with { type: 'json' };
import home from '../data/home.json' with { type: 'json' };
import { profile } from '../content.js';

const catalogRanks = new Map(catalogOrder.map((anchor, rank) => [anchor, rank]));
const catalogRank = record => catalogRanks.get(record.anchor) ?? catalogRanks.size;

export const locales = { en, ru };
export const languageCodes = Object.keys(locales);
export const siteBase = '/portfolio/';
export const localizedPath = (lang, route = '') => siteBase + (lang === 'en' ? '' : lang + '/') + route;

export function projectCount(count, lang) {
  const form = new Intl.PluralRules(lang).select(count);
  return (locales[lang].client.projectsShown[form] || locales[lang].client.projectsShown.other).replace('{count}', count);
}

export function getContent(lang) {
  const t = locales[lang];
  if (!t) throw new Error(`Unsupported language: ${lang}`);
  const records = localize(data.records, lang).map(record => ({ ...record, categoryLabel: t.categories[record.category], catalogCategory:home.groups.find(group=>group.catalogFilter&&(group.catalogAnchors||group.anchors).includes(record.anchor))?.catalogFilter||record.category }));
  const projects = localize(data.cases, lang).map(project => {
    const works = project.recordIds.map(id => records.find(record => record.id === id));
    const cover = works.find(record => record.id === project.coverRecordId) || works[0];
    return { ...project, records: works.filter(record=>!record.caseOnly), identityRecords:works.filter(record=>record.caseOnly), cover: cover.images[cover.coverImageIndex || 0], categoryLabel: project.categories.map(category => t.categories[category]).join(' / ') };
  });
  const homeGroups = localize(home.groups, lang).map(group => {
    const project = projects.find(project => project.slug === group.caseSlug);
    return { ...group, title: group.title || project.title, summary: group.summary || project.summary, records: group.anchors.flatMap(anchor => {
      const record = records.find(record => record.anchor === anchor);
      return group.previewImages ? group.previewImages.map((index,position) => ({
        ...record, images:[record.images[index]], title:group.previewTitles[position], categoryLabel:record.title,
        previewId:record.id+':'+index, linkAnchor:record.images[index].anchor
      })) : group.previewImagesByAnchor?.[anchor] !== undefined ? [{...record,images:[record.images[group.previewImagesByAnchor[anchor]]]}] : [record];
    }) };
  });
  const collage = home.collage.map(item => {
    const record = records.find(record => record.anchor === item.anchor);
    return { ...item, record, image: record.images[item.image] };
  });
  const catalogRecords = records.filter(record => !record.caseOnly);
  catalogRecords.sort((a, b) => catalogRank(a) - catalogRank(b));
  return { t, profile: { ...profile, name: t.name }, projects, records:catalogRecords, sourceRecords:records, favorites: records.filter(record => record.favorite), homeGroups, collage };
}

function localize(value, lang) {
  if (Array.isArray(value)) return value.map(item => localize(item, lang));
  if (value && typeof value === 'object') {
    if ('en' in value && 'ru' in value) return value[lang];
    return Object.fromEntries(Object.entries(value).map(([key, item]) => [key, localize(item, lang)]));
  }
  return value;
}
