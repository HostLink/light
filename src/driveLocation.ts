import type { query } from '.';

export async function driveLocation(queryFn: typeof query, index: number, path: string): Promise<string> {
    const response = await queryFn({
        app: { drive: { __args: { index }, name: true } }
    });
    const name = response.app?.drive?.name;
    if (!name) {
        throw new Error(`Filesystem not found for drive ${index}`);
    }
    return `${name}://${path.replace(/^\/+/, '')}`;
}
