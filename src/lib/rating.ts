// The rating is stored in half-stars: 7 displays as ★★★½
export function starsOf(halfStars: number): string {
	return '★'.repeat(Math.floor(halfStars / 2)) + (halfStars % 2 ? '½' : '');
}
