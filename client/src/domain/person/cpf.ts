export const CPF_LENGTH = 11;

/** Remove tudo que não for dígito. É o formato aceito pela API. */
export function onlyDigits(value: string): string {
    return value.replace(/\D/g, '');
}

/**
 * Aplica a máscara `000.000.000-00` de forma progressiva, para uso enquanto o usuário digita.
 * Dígitos além do 11º são descartados.
 */
export function formatCpf(value: string): string {
    const digits = onlyDigits(value).slice(0, CPF_LENGTH);

    return digits
        .replace(/^(\d{3})(\d)/, '$1.$2')
        .replace(/^(\d{3})\.(\d{3})(\d)/, '$1.$2.$3')
        .replace(/\.(\d{3})(\d{1,2})$/, '.$1-$2');
}

/**
 * Valida apenas o formato exigido pela API: exatamente 11 dígitos.
 * O dígito verificador não é validado (ver decisões do plano de design).
 */
export function isCpfFormatValid(value: string): boolean {
    return onlyDigits(value).length === CPF_LENGTH;
}
