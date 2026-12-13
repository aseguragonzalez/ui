import type { ReactNode } from 'react';
import { Button, ToastProvider, useToast } from '@aseguragonzalez/ui';

// Root: wrap the app once, e.g. in main.tsx:
//   createRoot(document.getElementById('root')!).render(<Providers><App /></Providers>);
export function Providers({ children }: { children: ReactNode }) {
  return <ToastProvider maxToasts={4}>{children}</ToastProvider>;
}

export function SaveSettingsButton({ save }: { save: () => Promise<void> }) {
  const { show } = useToast();

  async function handleSave() {
    try {
      await save();
      show({ message: 'Settings saved.', variant: 'success' });
    } catch {
      show({ message: 'Could not save. Try again.', variant: 'error', duration: 8000 });
    }
  }

  return <Button onClick={handleSave}>Save</Button>;
}

// duration: 0 keeps the toast until dismiss(id).
export function ExportButton({ exportData }: { exportData: () => Promise<void> }) {
  const { show, dismiss } = useToast();

  async function handleExport() {
    const id = show({ message: 'Exporting… this can take a moment.', variant: 'info', duration: 0 });
    try {
      await exportData();
      show({ message: 'Export finished.', variant: 'success' });
    } catch {
      show({ message: 'The export failed.', variant: 'error' });
    } finally {
      dismiss(id);
    }
  }

  return <Button onClick={handleExport}>Export</Button>;
}
