import dayjs from 'dayjs';
import { describe, expect, it } from 'vitest';

import { formatBirthDate, fromApiDate, isFutureDate, toApiDate } from './birth-date';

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

describe('toApiDate / fromApiDate', () => {
    it('round-trips an API date without shifting the day', () => {
        expect(toApiDate(fromApiDate('1990-03-15'))).toBe('1990-03-15');
        expect(toApiDate(fromApiDate('2000-01-01'))).toBe('2000-01-01');
    });

    it('formats a picked date as YYYY-MM-DD', () => {
        expect(toApiDate(dayjs(new Date(1985, 11, 31, 23, 59)))).toBe('1985-12-31');
    });
});

describe('isFutureDate', () => {
    it('is false for today and past dates', () => {
        expect(isFutureDate(dayjs())).toBe(false);
        expect(isFutureDate(dayjs('1990-03-15'))).toBe(false);
    });

    it('is true from tomorrow on', () => {
        expect(isFutureDate(dayjs().add(1, 'day'))).toBe(true);
    });
});
