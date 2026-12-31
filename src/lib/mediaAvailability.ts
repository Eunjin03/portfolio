import fs from 'node:fs';
import path from 'node:path';
import type { ProjectGalleryItem, ProjectItem } from './content';

function publicAssetExists(src: string | undefined | null): boolean {
  if (!src) return false;
  if (/^https?:\/\//i.test(src)) return true;
  const relativePath = src.replace(/^\/+/, '');
  const fullPath = path.join(process.cwd(), 'public', relativePath);
  try {
    return fs.existsSync(fullPath);
  } catch {
    return false;
  }
}

function isRenderableMedia(item: ProjectGalleryItem): boolean {
  if (item.approved === false) return false;
  if (item.active === false) return false;
  return publicAssetExists(item.src);
}

/**
 * Server-only sanitizer that filters out unapproved, inactive, or missing media files
 * before passing project data to client components.
 * Preserves Hero video/poster/thumbnail untouched while strictly gating detail gallery & feature media.
 */
export function resolveRenderableProject(project: ProjectItem): ProjectItem {
  const activeGallery = (project.gallery ?? [])
    .filter(isRenderableMedia)
    .map((item) => ({
      ...item,
      poster: item.poster && publicAssetExists(item.poster) ? item.poster : undefined,
    }))
    .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

  const activeGalleryIds = new Set(
    activeGallery.map((g) => g.id).filter((id): id is string => Boolean(id))
  );

  const activeFeatures = project.features?.map((feature) => {
    const validMedia = (feature.media ?? [])
      .filter(isRenderableMedia)
      .map((item) => ({
        ...item,
        poster: item.poster && publicAssetExists(item.poster) ? item.poster : undefined,
      }))
      .sort((a, b) => (a.order ?? 99) - (b.order ?? 99));

    const validGalleryLinkId =
      feature.galleryLinkId && activeGalleryIds.has(feature.galleryLinkId)
        ? feature.galleryLinkId
        : undefined;

    return {
      ...feature,
      media: validMedia,
      galleryLinkId: validGalleryLinkId,
    };
  });

  return {
    ...project,
    gallery: activeGallery,
    features: activeFeatures,
  };
}
