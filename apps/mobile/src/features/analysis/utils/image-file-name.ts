const FILE_NAME_PATTERN = /^[^/\\]+\.[a-z0-9]+$/i;

/**
 * Returns the file name at the end of a local image URI, or null when the URI
 * has none (data: and blob: URIs on web, or an opaque content id on Android).
 */
export function getImageFileName(uri: string): string | null {
  if (uri.startsWith('data:') || uri.startsWith('blob:')) {
    return null;
  }

  const path = uri.split(/[?#]/)[0];
  const lastSegment = path.slice(path.lastIndexOf('/') + 1);
  const fileName = safeDecode(lastSegment);

  return FILE_NAME_PATTERN.test(fileName) ? fileName : null;
}

function safeDecode(segment: string): string {
  try {
    return decodeURIComponent(segment);
  } catch {
    // A malformed escape sequence is still a usable, if odd-looking, name.
    return segment;
  }
}
