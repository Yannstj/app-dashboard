import { fetchImages, resetImage, uploadImage } from '#lib/image/api.ts';
import type { ImageKind, UserImage } from '#lib/image/types.ts';

const API_URL: string = import.meta.env.VITE_API_URL;

// URL of the uploaded image of each kind, null while the default one applies.
// A plain <img> cannot send the Bearer token: with authentication on, the image route needs another way
let urls = $state<Record<ImageKind, string | null>>({
	banner: null,
	banner_sand: null,
	banner_dark: null,
	profile: null
});

export const customImage = (kind: ImageKind) => urls[kind];

const urlOf = (images: UserImage[], kind: ImageKind) => {
	const image = images.find((candidate) => candidate.kind === kind);
	return image ? `${API_URL}/images/${image.id}` : null;
};

export async function loadImages() {
	const images = await fetchImages();
	urls = {
		banner: urlOf(images, 'banner'),
		banner_sand: urlOf(images, 'banner_sand'),
		banner_dark: urlOf(images, 'banner_dark'),
		profile: urlOf(images, 'profile')
	};
}

export async function replaceImage(kind: ImageKind, file: File) {
	await uploadImage(kind, file);
	await loadImages();
}

export async function removeImage(kind: ImageKind) {
	await resetImage(kind);
	await loadImages();
}
