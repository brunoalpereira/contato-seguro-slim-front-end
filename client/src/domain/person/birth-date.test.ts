import { describe, expect, it } from 'vitest';

import { formatBirthDate } from './birth-date';

describe('formatBirthDate', () => {
    it('formats an API date for display', () => {
        expect(formatBirthDate('1990-03-15')).toBe('15/03/1990');
    });

    it('does not shift the day on month or year boundaries', () => {
        expect(formatBirthDate('2000-01-01')).toBe('01/01/2000');
        expect(formatBirthDate('1999-12-31')).toBe('31/12/1999');
    });

    it('returns the original value when it is not a valid date', () => {
        expect(formatBirthDate('invalid')).toBe('invalid');
    });
});
