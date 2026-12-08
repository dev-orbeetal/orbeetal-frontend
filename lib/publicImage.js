/**
 * Stock images are served from public/. The CMS sometimes still names the old
 * extension (a .png that was converted to .jpg). Rewrite those to a file that
 * is actually in the build, and leave every other string unchanged.
 */

const EXTENSIONS = [".jpg", ".jpeg", ".webp", ".png", ".gif", ".svg", ".avif"];

let catalog;

function readCatalog() {
  if (catalog) return catalog;
  catalog = { files: new Set(), stems: new Map() };
  let listed = [];
  try {
    listed = JSON.parse(process.env.PUBLIC_IMAGE_FILES || "[]");
  } catch {
    listed = [];
  }
  for (const file of listed) {
    if (typeof file !== "string" || !file.startsWith("/")) continue;
    catalog.files.add(file);
    const lower = file.toLowerCase();
    const extension = EXTENSIONS.find((item) => lower.endsWith(item));
    if (!extension) continue;
    const stem = lower.slice(0, -extension.length);
    const group = catalog.stems.get(stem) || [];
    group.push(file);
    catalog.stems.set(stem, group);
  }
  return catalog;
}

export function resolvePublicImage(src) {
  if (typeof src !== "string") return src;
  const trimmed = src.trim();
  if (!trimmed.startsWith("/") || trimmed.startsWith("/media/") || trimmed.startsWith("//")) {
    return src;
  }
  const { files, stems } = readCatalog();
  if (!files.size) return src;
  const queryAt = trimmed.indexOf("?");
  const path = queryAt === -1 ? trimmed : trimmed.slice(0, queryAt);
  const query = queryAt === -1 ? "" : trimmed.slice(queryAt);
  if (files.has(path)) return src;
  const lower = path.toLowerCase();
  const extension = EXTENSIONS.find((item) => lower.endsWith(item));
  if (!extension) return src;
  const options = stems.get(lower.slice(0, -extension.length));
  if (!options?.length) return src;
  const ranked = [...options].sort((left, right) => {
    const leftExt = EXTENSIONS.find((item) => left.toLowerCase().endsWith(item));
    const rightExt = EXTENSIONS.find((item) => right.toLowerCase().endsWith(item));
    return EXTENSIONS.indexOf(leftExt) - EXTENSIONS.indexOf(rightExt);
  });
  return ranked[0] + query;
}

export function resolvePublicImages(value) {
  if (typeof value === "string") return resolvePublicImage(value);
  if (Array.isArray(value)) return value.map(resolvePublicImages);
  if (value && typeof value === "object") {
    const resolved = {};
    for (const [key, item] of Object.entries(value)) {
      resolved[key] = resolvePublicImages(item);
    }
    return resolved;
  }
  return value;
}
