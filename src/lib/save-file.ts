/**
 * Saves a file made in the browser. An iPhone first asks whether to download it, so the address of the file
 * must still work a while after the tap.
 */
export function saveFile(file: Blob | null, name: string) {
  if (!file) return;
  const link = document.createElement("a");
  link.href = URL.createObjectURL(file);
  link.download = name;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(link.href), 120_000);
}
