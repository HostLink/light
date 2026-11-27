import { query, mutation } from '.';
import { driveLocation } from './driveLocation';

export type FolderFields = {
    name?: string,
    path?: string
}

export type QueryFolderFields = Record<keyof FolderFields, boolean>

const defaultFields: QueryFolderFields = {
    name: true,
    path: true
}

/**
 * @deprecated Use `fs.listFolders` from `filesystem` instead.
 */
export const listFolders = (index: number, path: string, fields: QueryFolderFields = defaultFields) => {
    return query({
        app: {
            drive: {
                __args: { index },
                folders: {
                    __args: { path },
                    ...fields
                }
            }
        }
    }).then(resp => resp.app.drive.folders) as Promise<Array<Record<keyof FolderFields, any>>>;
}

/**
 * @deprecated Use `fs.createFolder` / `fs.deleteFolder` / `fs.renameFolder` from `filesystem` instead.
 */
export default (index: number, queryFn: typeof query = query, mutationFn: typeof mutation = mutation) => {
    return {
        list: (path: string, fields: QueryFolderFields = defaultFields) => {
            return queryFn({ app: { drive: { __args: { index }, folders: { __args: { path }, ...fields } } } })
                .then(resp => resp.app.drive.folders);
        },
        create: async (path: string) => {
            const location = await driveLocation(queryFn, index, path);
            return mutationFn({ lightFSCreateFolder: { __args: { location } } }).then(res => res.lightFSCreateFolder);
        },
        delete: async (path: string) => {
            const location = await driveLocation(queryFn, index, path);
            return mutationFn({ lightFSDeleteFolder: { __args: { location } } }).then(res => res.lightFSDeleteFolder);
        },
        rename: async (path: string, name: string) => {
            const location = await driveLocation(queryFn, index, path);
            return mutationFn({ lightFSRenameFolder: { __args: { location, newName: name } } }).then(res => res.lightFSRenameFolder);
        }
    };
}
