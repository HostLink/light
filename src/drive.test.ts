import { expect, it, vi } from 'vitest';
import { createDrive } from './drive';
import type { mutation, query } from '.';

it('maps legacy Drive writes to the filesystem selected by index', async () => {
    const queryFn = vi.fn().mockResolvedValue({ app: { drive: { name: 'assets' } } });
    const mutationFn = vi.fn()
        .mockResolvedValueOnce({ lightFSMove: true })
        .mockResolvedValueOnce({ lightFSRenameFolder: true })
        .mockResolvedValueOnce({
            lightFSUploadTempFile: { name: 'file.txt', path: 'temp/file.txt', size: 4, mimeType: 'text/plain' }
        });
    const drive = createDrive(queryFn as typeof query, mutationFn as typeof mutation)(2);

    await expect(drive.moveFile('/in/file.txt', '/out')).resolves.toBe(true);
    await expect(drive.renameFolder('/old', 'new')).resolves.toBe(true);
    const file = new File(['test'], 'file.txt');
    await expect(drive.uploadTempFile(file)).resolves.toEqual({
        name: 'file.txt', path: 'temp/file.txt', size: 4, mime: 'text/plain'
    });

    expect(queryFn).toHaveBeenCalledWith({ app: { drive: { __args: { index: 2 }, name: true } } });
    expect(mutationFn).toHaveBeenNthCalledWith(1, {
        lightFSMove: { __args: { from: 'assets://in/file.txt', to: 'assets://out' } }
    });
    expect(mutationFn).toHaveBeenNthCalledWith(2, {
        lightFSRenameFolder: { __args: { location: 'assets://old', newName: 'new' } }
    });
    expect(mutationFn).toHaveBeenNthCalledWith(3, {
        lightFSUploadTempFile: {
            __args: { location: 'assets://temp', file },
            name: true, path: true, size: true, mimeType: true
        }
    });
});
