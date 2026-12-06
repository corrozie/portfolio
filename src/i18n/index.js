import en from './en.js';
import ru from './ru.js';
import { projects, profile } from '../content.js';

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
  return {
    t,
    profile: { ...profile, name: t.name },
    projects: projects.map(project => {
      const copy = t.projects[project.slug];
      if (!copy) throw new Error(`Missing ${lang} project: ${project.slug}`);
      return {
        ...project,
        ...copy,
        category: project.category,
        categoryLabel: t.categories[project.category],
        images: project.images.map((image, i) => ({ ...image, ...copy.images[i] })),
        links: project.links.map((link, i) => ({ ...link, label: copy.links[i] }))
      };
    })
  };
}
