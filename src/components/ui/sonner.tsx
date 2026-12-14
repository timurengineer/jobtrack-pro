import { Toaster as Sonner } from 'sonner';
import { useUIStore } from '@/store/uiStore';

type ToasterProps = React.ComponentProps<typeof Sonner>;

export function Toaster(props: ToasterProps) {
  const theme = useUIStore((s) => s.theme);
  return (
    <Sonner
      theme={theme}
      position="top-right"
      richColors
      closeButton
      toastOptions={{ classNames: { toast: '!rounded-md !border-0 !shadow-popover' } }}
      {...props}
    />
  );
}
