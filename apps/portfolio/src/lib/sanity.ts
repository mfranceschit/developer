import { createClient } from '@sanity/client';
import groq from 'groq';

import { pruneWork, type RawExperience, type WorkExperience } from '@/lib/work';

// import.meta.env is replaced with void 0 by Vite for non-PUBLIC server vars in SSR chunks;
// process.env is the correct runtime source for server-only secrets.
export const sanityClient = createClient({
  projectId: process.env.SANITY_PROJECT_ID,
  dataset: process.env.SANITY_DATASET,
  apiVersion: process.env.SANITY_API_VERSION ?? '2023-12-08',
  useCdn: false,
});

export interface Project {
  _id: string;
  name: string;
  slug: string;
  technologies: string[];
}

export interface ProjectDetail {
  _id: string;
  name: string;
  slug: string;
  image: string;
  url: string;
  repository: string;
  privateRepository?: boolean;
  description: SanityBlock[];
  technologies: string[];
  kinds: string[];
  tagline?: string;
}

export interface SanityBlock {
  _type: string;
  children?: Array<{ text: string }>;
}

export interface Certificate {
  _id: string;
  name: string;
  image: string;
  date: string;
  issued: string;
  url: string;
}

export interface Degree {
  _id: string;
  name: string;
  image: string;
  issued: string;
}

export interface About {
  title: string;
  body: SanityBlock[];
  stack: string[];
}

export function renderBlocks(blocks: SanityBlock[]): string[] {
  if (!blocks) return [];
  return blocks
    .filter((b) => b._type === 'block')
    .map((b) => b.children?.map((c) => c.text).join('') ?? '');
}

export async function getProjects(): Promise<Project[]> {
  return sanityClient.fetch(
    groq`*[_type == "project"]{
      _id,
      name,
      "slug": slug.current,
      technologies
    }`,
  );
}

export async function getProject(slug: string, locale = 'en'): Promise<ProjectDetail> {
  return sanityClient.fetch(
    groq`*[_type == "project" && slug.current == $slug][0]{
      _id,
      name,
      "slug": slug.current,
      "image": image.asset->url,
      repository,
      privateRepository,
      url,
      "description": description[$locale],
      technologies,
      "kinds": coalesce(kinds, []),
      "tagline": coalesce(select(tagline[$locale] != "" => tagline[$locale]), tagline.en)
    }`,
    { slug, locale },
  );
}

// A missing or empty translation falls back to English; weak references to unpublished
// documents resolve to null here and pruneWork drops them.
export async function getWork(locale = 'en'): Promise<WorkExperience[]> {
  const raw: RawExperience[] = await sanityClient.fetch(
    groq`*[_type == "experience"] | order(startDate desc){
      _id,
      company,
      startDate,
      endDate,
      "role": coalesce(select(role[$locale] != "" => role[$locale]), role.en),
      "summary": coalesce(select(count(summary[$locale]) > 0 => summary[$locale]), summary.en, []),
      "products": products[]->{
        _id,
        name,
        "slug": slug.current,
        client,
        url,
        "tagline": coalesce(select(tagline[$locale] != "" => tagline[$locale]), tagline.en),
        "summary": coalesce(select(count(summary[$locale]) > 0 => summary[$locale]), summary.en, []),
        "image": image.asset->url,
        "projects": projects[]->{
          _id,
          name,
          "slug": slug.current,
          "technologies": coalesce(technologies, []),
          "kinds": coalesce(kinds, []),
          "tagline": coalesce(select(tagline[$locale] != "" => tagline[$locale]), tagline.en),
          "image": image.asset->url
        }
      }
    }`,
    { locale },
  );
  return pruneWork(raw);
}

export async function getCertifications(locale = 'en'): Promise<Certificate[]> {
  return sanityClient.fetch(
    groq`*[_type == "certification"]{
      _id,
      name,
      "image": image.asset->url,
      date,
      url,
      "issued": issued[$locale]
    } | order(date desc)`,
    { locale },
  );
}

export async function getDegrees(locale = 'en'): Promise<Degree[]> {
  return sanityClient.fetch(
    groq`*[_type == "degree"]{
      _id,
      "name": name[$locale],
      "image": image.asset->url,
      "issued": issued[$locale]
    }`,
    { locale },
  );
}

export async function getAbout(locale = 'en'): Promise<About | null> {
  return sanityClient.fetch(
    groq`*[_type == "about"][0]{
      "title": title[$locale],
      "body": body[$locale],
      stack
    }`,
    { locale },
  );
}
