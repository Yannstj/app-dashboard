import { describe, expect, it } from 'vitest';
import { starsOf } from '#lib/shared/rating.ts';

describe('starsOf', () => {
	it.each([
		[0, ''],
		[1, '½'],
		[7, '★★★½'],
		[10, '★★★★★']
	])('shows %i half-stars', (halfStars, expected) => {
		expect(starsOf(halfStars)).toBe(expected);
	});
});
