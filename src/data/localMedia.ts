export interface MediaItem {
  src: string;
  kind: 'image' | 'video';
  label: string;
  captions?: string;
}

function mediaDatabase() {
  return new Promise<IDBDatabase>((resolve, reject) => {
    const request = indexedDB.open('tramas-media', 1);
    request.onupgradeneeded = () => request.result.createObjectStore('files');
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error);
  });
}

export async function saveMedia(file: File): Promise<MediaItem> {
  if (!/^(image|video)\//.test(file.type)) throw new Error('Selecione um arquivo de foto ou vídeo.');
  const id = crypto.randomUUID();
  const db = await mediaDatabase();
  try {
    await new Promise<void>((resolve, reject) => {
      const tx = db.transaction('files', 'readwrite');
      tx.objectStore('files').put(file, id);
      tx.oncomplete = () => resolve();
      tx.onabort = () => reject(tx.error);
    });
  } finally {
    db.close();
  }
  return { src: `local:${id}`, kind: file.type.startsWith('video/') ? 'video' : 'image', label: file.name };
}

export async function readMedia(id: string): Promise<Blob | undefined> {
  const db = await mediaDatabase();
  try {
    return await new Promise((resolve, reject) => {
      const request = db.transaction('files').objectStore('files').get(id);
      request.onsuccess = () => resolve(request.result);
      request.onerror = () => reject(request.error);
    });
  } finally {
    db.close();
  }
}
