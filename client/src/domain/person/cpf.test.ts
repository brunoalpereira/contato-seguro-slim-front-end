import { describe, expect, it } from 'vitest';

import { formatCpf, isCpfFormatValid, onlyDigits } from './cpf';

describe('onlyDigits', () => {
    it('removes the mask', () => {
        expect(onlyDigits('123.456.789-01')).toBe('12345678901');
    });

    it('removes any non-digit character', () => {
        expect(onlyDigits(' 123a456 789/01 ')).toBe('12345678901');
    });

    it('returns an empty string when there are no digits', () => {
        expect(onlyDigits('abc')).toBe('');
    });
});

describe('formatCpf', () => {
    it.each([
        ['', ''],
        ['1', '1'],
        ['123', '123'],
        ['1234', '123.4'],
        ['123456', '123.456'],
        ['1234567', '123.456.7'],
        ['123456789', '123.456.789'],
        ['1234567890', '123.456.789-0'],
        ['12345678901', '123.456.789-01'],
    ])('formats "%s" progressively as "%s"', (input, expected) => {
        expect(formatCpf(input)).toBe(expected);
    });

    it('ignores digits beyond the 11th', () => {
        expect(formatCpf('123456789012345')).toBe('123.456.789-01');
    });

    it('reformats an already masked value', () => {
        expect(formatCpf('123.456.789-01')).toBe('123.456.789-01');
    });
});

describe('isCpfFormatValid', () => {
    it('accepts 11 digits, masked or not', () => {
        expect(isCpfFormatValid('12345678901')).toBe(true);
        expect(isCpfFormatValid('123.456.789-01')).toBe(true);
    });

    it('rejects fewer or more than 11 digits', () => {
        expect(isCpfFormatValid('1234567890')).toBe(false);
        expect(isCpfFormatValid('123456789012')).toBe(false);
        expect(isCpfFormatValid('')).toBe(false);
    });

    it('does not validate the check digits', () => {
        expect(isCpfFormatValid('11111111111')).toBe(true);
    });
});
