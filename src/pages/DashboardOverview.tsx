import { useState } from 'react';
import { useDashboardData } from '@/hooks/useDashboardData';
import type { HalloWelt } from '@/types/app';
import { LivingAppsService } from '@/services/livingAppsService';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { HalloWeltDialog } from '@/components/dialogs/HalloWeltDialog';
import { ConfirmDialog } from '@/components/ConfirmDialog';
import { AI_PHOTO_SCAN } from '@/config/ai-features';
import {
  IconAlertCircle,
  IconPlus,
  IconPencil,
  IconTrash,
  IconMessageCircle,
  IconUser,
} from '@tabler/icons-react';

export default function DashboardOverview() {
  const { halloWelt, loading, error, fetchAll } = useDashboardData();

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editRecord, setEditRecord] = useState<HalloWelt | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<HalloWelt | null>(null);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError error={error} onRetry={fetchAll} />;

  const handleCreate = async (fields: HalloWelt['fields']) => {
    await LivingAppsService.createHalloWeltEntry(fields);
    fetchAll();
  };

  const handleEdit = async (fields: HalloWelt['fields']) => {
    if (!editRecord) return;
    await LivingAppsService.updateHalloWeltEntry(editRecord.record_id, fields);
    fetchAll();
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    await LivingAppsService.deleteHalloWeltEntry(deleteTarget.record_id);
    setDeleteTarget(null);
    fetchAll();
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-foreground">Pinnwand</h1>
          <p className="text-sm text-muted-foreground mt-0.5">
            {halloWelt.length === 0
              ? 'Noch keine Nachrichten'
              : `${halloWelt.length} ${halloWelt.length === 1 ? 'Nachricht' : 'Nachrichten'}`}
          </p>
        </div>
        <Button
          onClick={() => { setEditRecord(null); setDialogOpen(true); }}
          className="shrink-0"
        >
          <IconPlus size={16} className="mr-2 shrink-0" />
          Neue Nachricht
        </Button>
      </div>

      {/* Message Wall */}
      {halloWelt.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-24 gap-4 rounded-2xl border border-dashed border-border bg-muted/30">
          <div className="w-16 h-16 rounded-2xl bg-primary/10 flex items-center justify-center">
            <IconMessageCircle size={32} stroke={1.5} className="text-primary/60" />
          </div>
          <div className="text-center">
            <p className="font-semibold text-foreground">Noch keine Nachrichten</p>
            <p className="text-sm text-muted-foreground mt-1">Schreibe die erste Nachricht!</p>
          </div>
          <Button
            onClick={() => { setEditRecord(null); setDialogOpen(true); }}
            variant="outline"
          >
            <IconPlus size={16} className="mr-2 shrink-0" />
            Nachricht schreiben
          </Button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {halloWelt.map((entry) => (
            <div
              key={entry.record_id}
              className="relative flex flex-col gap-3 rounded-2xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow overflow-hidden"
            >
              {/* Avatar + Name */}
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                  <IconUser size={18} className="text-primary/70" />
                </div>
                <div className="min-w-0">
                  <p className="font-semibold text-foreground truncate">
                    {[entry.fields.vorname, entry.fields.nachname].filter(Boolean).join(' ') || '—'}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {entry.createdat ? new Date(entry.createdat).toLocaleDateString('de-DE', { day: '2-digit', month: '2-digit', year: 'numeric' }) : ''}
                  </p>
                </div>
              </div>

              {/* Message */}
              {entry.fields.nachricht && (
                <p className="text-sm text-foreground/80 leading-relaxed line-clamp-4 whitespace-pre-wrap break-words min-w-0">
                  {entry.fields.nachricht}
                </p>
              )}

              {/* Actions */}
              <div className="flex gap-2 mt-auto pt-2 border-t border-border/50">
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-3 text-xs flex-1"
                  onClick={() => { setEditRecord(entry); setDialogOpen(true); }}
                >
                  <IconPencil size={14} className="mr-1.5 shrink-0" />
                  Bearbeiten
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  className="h-8 px-3 text-xs text-destructive hover:text-destructive hover:bg-destructive/10"
                  onClick={() => setDeleteTarget(entry)}
                >
                  <IconTrash size={14} className="shrink-0" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Create / Edit Dialog */}
      <HalloWeltDialog
        open={dialogOpen}
        onClose={() => { setDialogOpen(false); setEditRecord(null); }}
        onSubmit={editRecord ? handleEdit : handleCreate}
        defaultValues={editRecord?.fields}
        enablePhotoScan={AI_PHOTO_SCAN['HalloWelt']}
      />

      {/* Delete Confirm */}
      <ConfirmDialog
        open={!!deleteTarget}
        title="Nachricht löschen"
        description={`Soll die Nachricht von ${[deleteTarget?.fields.vorname, deleteTarget?.fields.nachname].filter(Boolean).join(' ') || 'diesem Eintrag'} wirklich gelöscht werden?`}
        onConfirm={handleDelete}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}

function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Skeleton className="h-8 w-48" />
        <Skeleton className="h-9 w-36" />
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {[...Array(6)].map((_, i) => <Skeleton key={i} className="h-44 rounded-2xl" />)}
      </div>
    </div>
  );
}

function DashboardError({ error, onRetry }: { error: Error; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center justify-center py-24 gap-4">
      <div className="w-12 h-12 rounded-2xl bg-destructive/10 flex items-center justify-center">
        <IconAlertCircle size={22} className="text-destructive" />
      </div>
      <div className="text-center">
        <h3 className="font-semibold text-foreground mb-1">Fehler beim Laden</h3>
        <p className="text-sm text-muted-foreground max-w-xs">{error.message}</p>
      </div>
      <Button variant="outline" size="sm" onClick={onRetry}>Erneut versuchen</Button>
    </div>
  );
}
