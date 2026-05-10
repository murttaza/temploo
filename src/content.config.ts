import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

export const CATEGORIES = [
  'dental',
  'beauty',
  'aesthetics',
  'doctors',
  'cancer',
  'legal',
  'restaurants',
  'students',
  'teachers',
  'wedding',
] as const;

export const CATEGORY_LABELS: Record<(typeof CATEGORIES)[number], string> = {
  dental: 'Dental Clinics',
  beauty: 'Beauty Salons',
  aesthetics: 'Aesthetics',
  doctors: 'Doctors',
  cancer: 'Cancer Clinics',
  legal: 'Legal',
  restaurants: 'Restaurants',
  students: 'Students',
  teachers: 'Teachers',
  wedding: 'Wedding',
};

export const CATEGORY_TAGLINES: Record<(typeof CATEGORIES)[number], string> = {
  dental: 'Professional templates for dental clinics.',
  beauty: 'Templates that make every salon look polished.',
  aesthetics: 'Refined design for spas and aesthetics studios.',
  doctors: 'Clear, calm, and trustworthy patient materials.',
  cancer: 'Warm, hopeful templates for oncology practices.',
  legal: 'Authoritative templates for law firms and legal pros.',
  restaurants: 'Mouth-watering menus, social posts, and more.',
  students: 'Note systems, planners, and study aids.',
  teachers: 'Lesson plans, worksheets, and classroom decor.',
  wedding: 'Invitations, programs, and signage for the big day.',
};

const templates = defineCollection({
  loader: glob({ pattern: '**/*.md', base: './src/content/templates' }),
  schema: z.object({
    title: z.string(),
    category: z.enum(CATEGORIES),
    status: z.enum(['available', 'coming-soon']).default('available'),
    price: z.number().optional(),
    currency: z.string().default('USD'),
    etsy_url: z.string().url().optional(),
    thumbnail: z.string(),
    gallery: z.array(z.string()).default([]),
    description: z.string(),
    tags: z.array(z.string()).default([]),
    format: z.enum(['canva', 'pdf', 'figma']).default('canva'),
    page_count: z.number().optional(),
    dimensions: z.string().optional(),
    featured: z.boolean().default(false),
    color_palette: z.array(z.string()).default([]),
    publishedAt: z.coerce.date().default(() => new Date()),
  }),
});

export const collections = { templates };
