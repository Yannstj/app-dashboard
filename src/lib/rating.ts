// La note est stockée en demi-étoiles : 7 s'affiche ★★★½
export function starsOf(halfStars: number): string {
	return '★'.repeat(Math.floor(halfStars / 2)) + (halfStars % 2 ? '½' : '');
}
