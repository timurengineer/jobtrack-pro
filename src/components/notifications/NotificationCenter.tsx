import { useNavigate } from 'react-router-dom';
import { AlarmClock, BellOff, CalendarClock, CheckCheck, Info, MailWarning, Newspaper, Trash2, X } from 'lucide-react';
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from '@/components/ui/sheet';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ListSkeleton } from '@/components/common/PageSkeleton';
import { useNotificationMutations, useNotifications } from '@/hooks/useNotifications';
import { NOTIFICATION_TYPE_LABELS, ROUTES } from '@/lib/constants';
import { useT } from '@/lib/i18n';
import { cn, timeAgo } from '@/lib/utils';
import type { NotificationRow, NotificationType } from '@/types';

const ICONS: Record<NotificationType, { icon: typeof Info; className: string }> = {
  interview_reminder: { icon: CalendarClock, className: 'bg-violet-500/15 text-violet-600 dark:text-violet-300' },
  follow_up_reminder: { icon: AlarmClock, className: 'bg-amber-500/15 text-amber-600 dark:text-amber-300' },
  no_response_alert: { icon: MailWarning, className: 'bg-red-500/15 text-red-600 dark:text-red-300' },
  daily_summary: { icon: Newspaper, className: 'bg-blue-500/15 text-blue-600 dark:text-blue-300' },
  system: { icon: Info, className: 'bg-muted text-muted-foreground' },
};

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export function NotificationCenter({ open, onOpenChange }: Props) {
  const { data, isLoading, error, refetch, unreadCount } = useNotifications();
  const { markRead, markAllRead, remove, clearAll } = useNotificationMutations();
  const navigate = useNavigate();
  const t = useT();

  const openNotification = (n: NotificationRow) => {
    if (!n.is_read) markRead.mutate(n.id);
    if (n.application_id) {
      navigate(ROUTES.application(n.application_id));
      onOpenChange(false);
    }
  };

  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="flex flex-col gap-0 p-0">
        <SheetHeader className="border-b p-4">
          <SheetTitle>{t('notifications.title')}</SheetTitle>
          <SheetDescription>{unreadCount > 0 ? `${unreadCount} unread` : t('notifications.empty')}</SheetDescription>
          <div className="flex gap-2 pt-2">
            <Button size="sm" variant="outline" onClick={() => markAllRead.mutate()} disabled={unreadCount === 0 || markAllRead.isPending}>
              <CheckCheck /> Mark all as read
            </Button>
            <Button size="sm" variant="ghost" onClick={() => clearAll.mutate()} disabled={!data?.length || clearAll.isPending} className="text-destructive hover:text-destructive">
              <Trash2 /> Clear all
            </Button>
          </div>
        </SheetHeader>
        <ScrollArea className="flex-1">
          <div className="p-2">
            {isLoading ? (
              <div className="p-2"><ListSkeleton rows={5} /></div>
            ) : error ? (
              <ErrorState error={error} onRetry={() => refetch()} />
            ) : !data?.length ? (
              <EmptyState icon={BellOff} title={t('notifications.empty')} description="Reminders and alerts will appear here." />
            ) : (
              <ul className="space-y-1" aria-label="Notifications list">
                {data.map((n) => {
                  const { icon: Icon, className } = ICONS[n.type];
                  return (
                    <li key={n.id} className={cn('group relative flex gap-3 rounded-lg p-3 transition-colors hover:bg-accent', !n.is_read && 'bg-primary/5')}>
                      <span className={cn('flex h-9 w-9 shrink-0 items-center justify-center rounded-lg', className)}>
                        <Icon className="h-4 w-4" aria-hidden />
                      </span>
                      <button type="button" onClick={() => openNotification(n)} className="min-w-0 flex-1 text-left focus:outline-none">
                        <span className="flex items-center gap-2">
                          <span className="truncate text-sm font-medium">{n.title}</span>
                          {!n.is_read && <span className="h-2 w-2 shrink-0 rounded-full bg-primary" aria-label="Unread" />}
                        </span>
                        <span className="mt-0.5 line-clamp-2 block text-xs text-muted-foreground">{n.message}</span>
                        <span className="mt-1 block text-[11px] text-muted-foreground">
                          {NOTIFICATION_TYPE_LABELS[n.type]} · {timeAgo(n.created_at)}
                        </span>
                      </button>
                      <div className="flex flex-col gap-1 opacity-100 sm:opacity-0 sm:group-focus-within:opacity-100 sm:group-hover:opacity-100">
                        {!n.is_read && (
                          <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => markRead.mutate(n.id)} aria-label="Mark as read">
                            <CheckCheck />
                          </Button>
                        )}
                        <Button size="icon" variant="ghost" className="h-7 w-7" onClick={() => remove.mutate(n.id)} aria-label="Delete notification">
                          <X />
                        </Button>
                      </div>
                    </li>
                  );
                })}
              </ul>
            )}
          </div>
        </ScrollArea>
      </SheetContent>
    </Sheet>
  );
}
