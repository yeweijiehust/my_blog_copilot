import { z } from 'zod';
import * as settingsRepository from '../repositories/settingsRepository.js';

const settingsSchema = z.object({
  siteTitle: z.string().trim().min(3).max(80),
  tagline: z.string().trim().max(140).optional(),
  bioMarkdown: z.string().max(2000).optional(),
  twitter: z.string().trim().max(80).optional(),
  github: z.string().trim().max(80).optional()
});

type SettingsInput = z.infer<typeof settingsSchema>;

const sanitize = (value?: string) => (value?.trim() ? value.trim() : null);

export async function getSettings() {
  return settingsRepository.getSettings();
}

export async function updateSettings(payload: unknown) {
  const data = settingsSchema.parse(payload);

  return settingsRepository.updateSettings({
    siteTitle: data.siteTitle,
    tagline: sanitize(data.tagline ?? undefined),
    bioMarkdown: sanitize(data.bioMarkdown ?? undefined),
    twitter: sanitize(data.twitter ?? undefined),
    github: sanitize(data.github ?? undefined)
  });
}
