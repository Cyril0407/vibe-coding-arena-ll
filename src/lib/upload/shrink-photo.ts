/**
 * Réduction des photos de cours dans le navigateur, avant l'envoi à /api/course-packs.
 * À appeler depuis l'écran de prise de photo, sur les fichiers choisis par l'élève.
 * Une photo de téléphone de 3 à 8 Mo ressort en JPEG d'environ 1 Mo (1 à 3 pages) ou 400 Ko (4 à 10 pages).
 * Un format que le navigateur sait afficher (HEIC sur Safari) ressort lui aussi en JPEG.
 */

/** Plus grand côté que Claude lit sans réduire l'image lui-même. */
const FULL_DETAIL_EDGE = 2576;
/** Côté retenu à partir de 4 pages, pour que 10 photos tiennent sous les 4 Mo de l'envoi. */
const MANY_PAGES_EDGE = 1600;
const JPEG_QUALITY = 0.82;

export const edgeForPages = (pageCount: number) => (pageCount <= 3 ? FULL_DETAIL_EDGE : MANY_PAGES_EDGE);

export function fitWithin(width: number, height: number, maxEdge: number): { width: number; height: number } {
  const scale = Math.min(1, maxEdge / Math.max(width, height));
  return { width: Math.max(1, Math.round(width * scale)), height: Math.max(1, Math.round(height * scale)) };
}

type Surface = { context: CanvasRenderingContext2D | OffscreenCanvasRenderingContext2D; toJpeg: () => Promise<Blob> };

/** OffscreenCanvas quand il existe, sinon un canvas classique (Safari avant la version 16.4). */
function createSurface(width: number, height: number): Surface {
  if (typeof OffscreenCanvas !== "undefined") {
    const canvas = new OffscreenCanvas(width, height);
    const context = canvas.getContext("2d");
    if (context) return { context, toJpeg: () => canvas.convertToBlob({ type: "image/jpeg", quality: JPEG_QUALITY }) };
  }
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext("2d");
  if (!context) throw new Error("Le navigateur ne sait pas redimensionner la photo");
  return {
    context,
    toJpeg: () =>
      new Promise((resolve, reject) =>
        canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error("Photo illisible"))), "image/jpeg", JPEG_QUALITY),
      ),
  };
}

async function shrinkOne(file: File, maxEdge: number, index: number): Promise<File> {
  if (!file.type.startsWith("image/")) return file;
  let bitmap: ImageBitmap;
  try {
    bitmap = await createImageBitmap(file, { imageOrientation: "from-image" });
  } catch {
    throw new Error(`La photo ${index + 1} n'a pas pu être lue par le navigateur. Reprends-la avec l'appareil photo.`);
  }
  try {
    const { width, height } = fitWithin(bitmap.width, bitmap.height, maxEdge);
    const surface = createSurface(width, height);
    surface.context.fillStyle = "#ffffff";
    surface.context.fillRect(0, 0, width, height);
    surface.context.drawImage(bitmap, 0, 0, width, height);
    const blob = await surface.toJpeg();
    return new File([blob], `page-${index + 1}.jpg`, { type: "image/jpeg" });
  } finally {
    bitmap.close();
  }
}

/** Rend les pages prêtes à l'envoi, dans le même ordre. Un PDF est rendu tel quel, le serveur contrôle sa taille. */
export async function shrinkPhotos(files: File[]): Promise<File[]> {
  const maxEdge = edgeForPages(files.length);
  // Une photo à la fois, pour qu'un téléphone d'entrée de gamme ne sature pas sa mémoire avec 10 photos.
  const pages: File[] = [];
  for (const [index, file] of files.entries()) pages.push(await shrinkOne(file, maxEdge, index));
  return pages;
}
