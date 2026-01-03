import { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

const SETTINGS_ID = 1;

const DEFAULT_SETTINGS: Prisma.SettingCreateInput = {
  id: SETTINGS_ID,
  siteTitle: 'Local Dev Blog',
  tagline: 'Build, test, and iterate locally.',
  bioMarkdown: 'Welcome to your personal writing lab. Ship ideas swiftly!',
  twitter: null,
  github: null
};

export async function getSettings() {
  return prisma.setting.upsert({
    where: { id: SETTINGS_ID },
    create: DEFAULT_SETTINGS,
    update: {}
  });
}

export async function updateSettings(data: Prisma.SettingUpdateInput) {
  await getSettings();
  return prisma.setting.update({
    where: { id: SETTINGS_ID },
    data
  });
}
