import { Toaster } from 'sonner';

export function AppToaster() {
  return (
    <Toaster
      position="top-center"
      closeButton
      richColors
      toastOptions={{
        style: {
          fontFamily: 'Plus Jakarta Sans Variable, sans-serif',
          borderRadius: '12px',
        },
      }}
    />
  );
}
