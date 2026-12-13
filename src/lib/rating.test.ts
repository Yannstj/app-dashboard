import { describe, expect, it } from 'vitest';
import { starsOf } from './rating';

describe('starsOf', () => {
	it.each([
		[0, ''],
		[1, '½'],
		[7, '★★★½'],
		[10, '★★★★★']
	])('affiche %i demi-étoiles', (halfStars, expected) => {
		expect(starsOf(halfStars)).toBe(expected);
	});
});
