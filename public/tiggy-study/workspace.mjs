// Small workspaces keep their existing format. Migrate once the localStorage
// budget becomes tight. Never point at the new snapshot before it commits.
const marker = '{"store":"indexedDB"}';
function snapshot(key, data) {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open("tiggy-workspaces", 1);
    request.onupgradeneeded = () =>
      request.result.createObjectStore("accounts");
    request.onerror = () => reject(request.error);
    request.onblocked = () =>
      reject(Error("Close older Tiggy tabs and try again."));
    request.onsuccess = () => {
      const db = request.result;
      const tx = db.transaction("accounts", data ? "readwrite" : "readonly");
      const store = tx.objectStore("accounts");
      const op = data ? store.put(data, key) : store.get(key);
      tx.oncomplete = () => {
        db.close();
        resolve(op.result);
      };
      tx.onabort = () => {
        db.close();
        reject(tx.error);
      };
    };
  });
}
export async function loadStudy(key) {
  const value = localStorage.getItem(key);
  if (value !== marker) return JSON.parse(value || "null");
  const data = await snapshot(key);
  if (!data) throw Error("No matching study snapshot");
  return data;
}
export async function saveStudy(key, data) {
  if (localStorage.getItem(key) !== marker) {
    const text = JSON.stringify(data);
    if (text.length < 1500000) {
      try {
        localStorage.setItem(key, text);
        return;
      } catch {
        /* try IndexedDB */
      }
    }
  }
  await snapshot(key, data);
  localStorage.setItem(key, marker);
}
