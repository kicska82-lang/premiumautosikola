export const INSTRUCTOR_IMAGE_BUCKET = "instructor-portraits";
export const INSTRUCTOR_IMAGE_PREFIX = "/instructor-images/";
export const MAX_INSTRUCTOR_IMAGE_BYTES = 3 * 1024 * 1024;

const filePattern = /^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}\.(jpg|png|webp)$/;

export function isInstructorImageFilename(value: string) {
  return filePattern.test(value);
}

export function isInstructorImagePath(value: unknown): value is string {
  return typeof value === "string" && value.startsWith(INSTRUCTOR_IMAGE_PREFIX)
    && isInstructorImageFilename(value.slice(INSTRUCTOR_IMAGE_PREFIX.length));
}

/** Only allow real raster signatures; never serve executable or SVG uploads. */
export function detectInstructorImage(bytes: Uint8Array): { extension: "jpg" | "png" | "webp"; mime: string } | null {
  if (bytes.length < 12 || bytes.length > MAX_INSTRUCTOR_IMAGE_BYTES) return null;
  if (bytes[0] === 255 && bytes[1] === 216 && bytes[2] === 255
      && bytes[bytes.length - 2] === 255 && bytes[bytes.length - 1] === 217)
    return { extension: "jpg", mime: "image/jpeg" };
  if ([137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v)
      && bytes[12] === 73 && bytes[13] === 72 && bytes[14] === 68 && bytes[15] === 82)
    return { extension: "png", mime: "image/png" };
  if ([82, 73, 70, 70].every((v, i) => bytes[i] === v)
      && [87, 69, 66, 80].every((v, i) => bytes[8 + i] === v))
    return { extension: "webp", mime: "image/webp" };
  return null;
}

export function instructorImageMime(filename: string): string {
  return filename.endsWith(".png") ? "image/png" : filename.endsWith(".webp") ? "image/webp" : "image/jpeg";
}
