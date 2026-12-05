/**
 * Triggers a browser download of in-memory text content — the shared mechanism behind every
 * "export"/"download sample" button on the upload screen. Nothing is sent anywhere; the file is
 * built as a Blob and handed to the browser via a throwaway object URL.
 */
export function downloadTextFile(content: string, filename: string, mimeType = "text/csv;charset=utf-8"): void {
  const blob = new Blob([content], { type: mimeType });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}
