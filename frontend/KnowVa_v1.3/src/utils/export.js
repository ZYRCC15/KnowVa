// Browser file download helpers (CSV and JSON exports)
export function downloadCSV(data, name) {
  if (!data.length) return;
  let keys = [... new Set(data.flatMap(x => Object.keys(x)))];
  let csv = [keys.join(','), ...data.map(x => keys.map(k => {
    let v = typeof x[k] === 'object' ? JSON.stringify(x[k]) : String(x[k] ?? '');
    return '"' + v.replaceAll('"', '""') + '"'
  }).join(','))].join('\r\n');
  downloadBlob(csv, name, 'text/csv;charset=utf-8')
};

// Formats data as pretty-printed JSON and triggers a browser file download.
export function downloadJSON(data, name) { downloadBlob(JSON.stringify(data, null, 2), name, 'application/json') };

// Creates a temporary object URL from a Blob and programmatically clicks an anchor element to download the file.
export function downloadBlob(content, name, type) {
  let url = URL.createObjectURL(new Blob([content], { type }));
  let a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}
