export namespace Person {
    export type Model = {
        id: number;
        name: string;
        /** Somente dígitos, 11 caracteres. */
        cpf: string;
        email: string;
        /** Data sem hora, no formato `YYYY-MM-DD`. */
        birth_date: string;
        created_at: string;
        updated_at: string | null;
        deleted_at: string | null;
    };
}
