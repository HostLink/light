export interface GraphQLErrorItem {
    message: string;
    locations?: Array<{ line: number; column: number }>;
    path?: Array<string | number>;
    extensions?: Record<string, unknown>;
}

export class GraphQLResponseError extends Error {
    constructor(
        public readonly errors: readonly GraphQLErrorItem[],
        public readonly data?: unknown,
    ) {
        super(errors[0]?.message ?? 'GraphQL request failed');
        this.name = 'GraphQLResponseError';
    }
}
