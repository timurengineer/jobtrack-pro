import { useState } from 'react';
import { Mail, Pencil, Phone, Plus, Trash2, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { EmptyState } from '@/components/common/EmptyState';
import { ErrorState } from '@/components/common/ErrorState';
import { ListSkeleton } from '@/components/common/PageSkeleton';
import { ConfirmDialog } from '@/components/common/ConfirmDialog';
import { useContactMutations, useContacts } from '@/hooks/useContacts';
import { initials } from '@/lib/utils';
import type { Contact } from '@/types';
import { ContactForm } from './ContactForm';

export function ContactList({ applicationId }: { applicationId: string }) {
  const { data, isLoading, error, refetch } = useContacts(applicationId);
  const { create, update, remove } = useContactMutations(applicationId);
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState<Contact | null>(null);

  const openNew = () => {
    setEditing(null);
    setFormOpen(true);
  };

  return (
    <Card>
      <CardHeader className="flex-row items-center justify-between space-y-0">
        <CardTitle>Contacts</CardTitle>
        <Button size="sm" onClick={openNew}><Plus /> Add contact</Button>
      </CardHeader>
      <CardContent>
        {isLoading ? (
          <ListSkeleton rows={3} />
        ) : error ? (
          <ErrorState error={error} onRetry={() => refetch()} />
        ) : !data?.length ? (
          <EmptyState icon={Users} title="No contacts yet" description="Add recruiters or hiring managers to keep track of who you talked to."
            action={<Button size="sm" variant="outline" onClick={openNew}><Plus /> Add contact</Button>} />
        ) : (
          <ul className="grid gap-3 sm:grid-cols-2">
            {data.map((c) => (
              <li key={c.id} className="flex gap-3 rounded-lg border p-3">
                <Avatar className="h-10 w-10">
                  <AvatarFallback className="bg-secondary text-foreground/80">{initials(c.name)}</AvatarFallback>
                </Avatar>
                <div className="min-w-0 flex-1">
                  <p className="truncate font-medium">{c.name}</p>
                  {c.role && <p className="truncate text-xs text-muted-foreground">{c.role}</p>}
                  <div className="mt-1 space-y-0.5 text-xs">
                    {c.email && <p className="truncate text-muted-foreground">{c.email}</p>}
                    {c.phone && <p className="truncate text-muted-foreground">{c.phone}</p>}
                  </div>
                  {c.notes && <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{c.notes}</p>}
                  <div className="mt-2 flex flex-wrap gap-1">
                    {c.email && (
                      <Button asChild size="sm" variant="outline" className="h-7">
                        <a href={`mailto:${c.email}`} aria-label={`Email ${c.name}`}><Mail /> Email</a>
                      </Button>
                    )}
                    {c.phone && (
                      <Button asChild size="sm" variant="outline" className="h-7">
                        <a href={`tel:${c.phone.replace(/[^\d+]/g, '')}`} aria-label={`Call ${c.name}`}><Phone /> Call</a>
                      </Button>
                    )}
                  </div>
                </div>
                <div className="flex flex-col gap-1">
                  <Button size="icon" variant="ghost" className="h-8 w-8" onClick={() => { setEditing(c); setFormOpen(true); }} aria-label={`Edit ${c.name}`}>
                    <Pencil />
                  </Button>
                  <Button size="icon" variant="ghost" className="h-8 w-8 text-destructive hover:text-destructive" onClick={() => setDeleting(c)} aria-label={`Delete ${c.name}`}>
                    <Trash2 />
                  </Button>
                </div>
              </li>
            ))}
          </ul>
        )}
      </CardContent>

      <ContactForm
        open={formOpen}
        onOpenChange={setFormOpen}
        contact={editing}
        onSubmit={(values) => (editing ? update.mutateAsync({ id: editing.id, input: values }) : create.mutateAsync(values))}
      />
      <ConfirmDialog
        open={!!deleting}
        onOpenChange={(o) => !o && setDeleting(null)}
        title="Delete contact?"
        description={deleting ? `${deleting.name} will be removed from this application.` : undefined}
        confirmLabel="Delete"
        onConfirm={async () => { if (deleting) await remove.mutateAsync(deleting.id); }}
      />
    </Card>
  );
}
