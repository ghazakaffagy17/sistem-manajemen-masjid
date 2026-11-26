import React, { useMemo, useState } from 'react';
import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { Pencil, Plus, Trash2 } from 'lucide-react';
import { ConfirmationDialog } from '@/components/common/ConfirmationDialog';
import { DataTableWrapper, type DataTableColumn } from '@/components/common/DataTableWrapper';
import { ModalDialog } from '@/components/common/ModalDialog';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { StatusBadge, getStatusTone } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Switch } from '@/components/ui/Switch';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { studySessionService } from '@/services/endpoints/studySessionService';
import { useAppStore } from '@/stores/useAppStore';
import { useAuthStore } from '@/stores/useAuthStore';
import type { StudySession, StudySessionStatus } from '@/types';
import {
  formatDateID,
  STUDY_STATUS_LABELS,
  toInputDateValue,
} from '@/utils/formatters';

const STUDY_CATEGORIES = [
  'Tafsir Al-Quran',
  'Hadits & Sunnah',
  'Fiqih Ibadah',
  'Aqidah & Akhlak',
  'Sirah Nabawiyah',
  'Kajian Remaja & Keluarga',
] as const;

export const StudySessionPage: React.FC = () => {
  const user = useAuthStore((s) => s.user);
  const selectedMosqueId = useAppStore((s) => s.selectedMosqueId);
  const pushToast = useAppStore((s) => s.pushToast);
  const queryClient = useQueryClient();

  const mosqueId =
    user?.role === 'ADMIN_MASJID'
      ? user.mosque_id || selectedMosqueId
      : selectedMosqueId;

  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<StudySession | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<StudySession | null>(null);

  const [title, setTitle] = useState('');
  const [ustazName, setUstazName] = useState('');
  const [category, setCategory] = useState<string>(STUDY_CATEGORIES[0]);
  const [sessionDate, setSessionDate] = useState(toInputDateValue(null));
  const [timeStart, setTimeStart] = useState('18:30');
  const [timeEnd, setTimeEnd] = useState('20:00');
  const [location, setLocation] = useState('Ruang Utama Masjid');
  const [status, setStatus] = useState<StudySessionStatus>('terjadwal');
  const [isPublic, setIsPublic] = useState(true);
  const [description, setDescription] = useState('');
  const [submitted, setSubmitted] = useState(false);

  const { data: sessions = [], isLoading } = useQuery({
    queryKey: ['study-sessions', mosqueId],
    queryFn: () => studySessionService.list(mosqueId),
    enabled: Boolean(mosqueId),
  });

  const filtered = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return sessions.filter((s) => {
      const matchStatus = statusFilter === 'all' || s.status === statusFilter;
      const matchSearch =
        !q ||
        s.title.toLowerCase().includes(q) ||
        s.ustaz_name.toLowerCase().includes(q) ||
        s.category.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [sessions, searchQuery, statusFilter]);

  const saveMutation = useMutation({
    mutationFn: () => {
      const payload = {
        title: title.trim(),
        ustaz_name: ustazName.trim(),
        category,
        session_date: sessionDate,
        time_start: timeStart,
        time_end: timeEnd,
        location: location.trim(),
        status,
        is_public: isPublic,
        description: description.trim() || null,
      };
      if (editing) {
        return studySessionService.update(mosqueId, editing.id, payload);
      }
      return studySessionService.create(mosqueId, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-sessions', mosqueId] });
      queryClient.invalidateQueries({ queryKey: ['mosque-dashboard', mosqueId] });
      pushToast(
        editing ? 'Jadwal kajian berhasil diperbarui.' : 'Jadwal kajian baru berhasil ditambahkan.',
        'success',
      );
      setFormOpen(false);
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal menyimpan jadwal kajian.'), 'error');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id: string) => studySessionService.remove(mosqueId, id),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['study-sessions', mosqueId] });
      queryClient.invalidateQueries({ queryKey: ['mosque-dashboard', mosqueId] });
      pushToast('Jadwal kajian berhasil dihapus.', 'success');
      setDeleteTarget(null);
    },
    onError: (err) => {
      pushToast(extractErrorMessage(err, 'Gagal menghapus jadwal kajian.'), 'error');
    },
  });

  const openCreate = () => {
    setEditing(null);
    setTitle('');
    setUstazName('');
    setCategory(STUDY_CATEGORIES[0]);
    setSessionDate(toInputDateValue(null));
    setTimeStart('18:30');
    setTimeEnd('20:00');
    setLocation('Ruang Utama Masjid');
    setStatus('terjadwal');
    setIsPublic(true);
    setDescription('');
    setSubmitted(false);
    setFormOpen(true);
  };

  const openEdit = (item: StudySession) => {
    setEditing(item);
    setTitle(item.title);
    setUstazName(item.ustaz_name);
    setCategory(item.category);
    setSessionDate(toInputDateValue(item.session_date));
    setTimeStart(item.time_start);
    setTimeEnd(item.time_end);
    setLocation(item.location);
    setStatus(item.status);
    setIsPublic(item.is_public);
    setDescription(item.description ?? '');
    setSubmitted(false);
    setFormOpen(true);
  };

  const columns: DataTableColumn<StudySession>[] = [
    {
      key: 'title',
      header: 'Judul & Tema Kajian',
      render: (item) => (
        <div>
          <div className="font-bold text-[#172033]">{item.title}</div>
          <div className="text-xs text-[#64748B]">{item.category}</div>
        </div>
      ),
    },
    {
      key: 'ustaz',
      header: 'Ustadz / Pemateri',
      render: (item) => <span className="font-semibold">{item.ustaz_name}</span>,
    },
    {
      key: 'schedule',
      header: 'Tanggal & Jam',
      render: (item) => (
        <div>
          <div className="font-semibold">{formatDateID(item.session_date)}</div>
          <div className="text-xs text-[#64748B]">
            {item.time_start} - {item.time_end} WIB
          </div>
        </div>
      ),
    },
    {
      key: 'location',
      header: 'Lokasi',
      render: (item) => <span className="text-xs text-[#64748B]">{item.location}</span>,
    },
    {
      key: 'status',
      header: 'Status',
      render: (item) => (
        <StatusBadge
          label={STUDY_STATUS_LABELS[item.status] ?? item.status}
          tone={getStatusTone(item.status)}
        />
      ),
    },
    {
      key: 'actions',
      header: 'Aksi',
      headerClassName: 'text-right',
      className: 'text-right',
      render: (item) => (
        <div className="inline-flex justify-end gap-1">
          <button
            type="button"
            onClick={() => openEdit(item)}
            aria-label={`Edit ${item.title}`}
            className="rounded-lg p-2 text-amber-600 hover:bg-amber-50"
          >
            <Pencil className="h-4 w-4" />
          </button>
          <button
            type="button"
            onClick={() => setDeleteTarget(item)}
            aria-label={`Hapus ${item.title}`}
            className="rounded-lg p-2 text-red-600 hover:bg-red-50"
          >
            <Trash2 className="h-4 w-4" />
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="w-full space-y-5">
      <div>
        <h2 className="text-xl font-extrabold text-[#172033]">Jadwal Kajian & Pembinaan</h2>
        <p className="mt-0.5 text-sm text-[#64748B]">
          Kelola sesi kajian keislaman beserta narasumber, jam pelaksanaan, dan notifikasi otomatis ke pengikut.
        </p>
      </div>

      <SearchFilterBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchPlaceholder="Cari judul kajian, nama ustadz, atau kategori..."
        filters={
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            aria-label="Filter status kajian"
            className="rounded-lg border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#172033]"
          >
            <option value="all">Semua Status</option>
            <option value="terjadwal">Terjadwal</option>
            <option value="berlangsung">Berlangsung</option>
            <option value="selesai">Selesai</option>
            <option value="dibatalkan">Dibatalkan</option>
          </select>
        }
        actions={
          <Button onClick={openCreate}>
            <Plus className="h-4 w-4" /> Tambah Kajian
          </Button>
        }
      />

      <DataTableWrapper
        caption="Jadwal Kajian Masjid"
        data={filtered}
        columns={columns}
        keyExtractor={(s) => s.id}
        isLoading={isLoading}
        emptyTitle="Belum ada jadwal kajian"
      />

      <ModalDialog
        open={formOpen}
        onClose={() => setFormOpen(false)}
        title={editing ? 'Edit Jadwal Kajian' : 'Tambah Jadwal Kajian Baru'}
        size="lg"
        footer={
          <>
            <Button variant="outline" onClick={() => setFormOpen(false)}>
              Batal
            </Button>
            <Button type="submit" form="study-form" isLoading={saveMutation.isPending}>
              Simpan Kajian
            </Button>
          </>
        }
      >
        <form
          id="study-form"
          onSubmit={(e) => {
            e.preventDefault();
            setSubmitted(true);
            if (!title.trim() || !ustazName.trim() || !sessionDate) {
              pushToast('Judul kajian, nama pemateri, dan tanggal wajib diisi.', 'error');
              return;
            }
            saveMutation.mutate();
          }}
          noValidate
          className="space-y-4"
        >
          <Input
            label="Judul Kajian *"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            required
            error={submitted && !title.trim() ? 'Wajib diisi' : undefined}
          />
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <Input
              label="Ustadz / Pemateri *"
              value={ustazName}
              onChange={(e) => setUstazName(e.target.value)}
              required
              error={submitted && !ustazName.trim() ? 'Wajib diisi' : undefined}
            />
            <Select label="Kategori" value={category} onChange={(e) => setCategory(e.target.value)}>
              {STUDY_CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </Select>
            <Input
              label="Tanggal Kajian *"
              type="date"
              value={sessionDate}
              onChange={(e) => setSessionDate(e.target.value)}
              required
            />
            <Input
              label="Lokasi Ruangan *"
              value={location}
              onChange={(e) => setLocation(e.target.value)}
              required
            />
            <Input
              label="Jam Mulai *"
              value={timeStart}
              onChange={(e) => setTimeStart(e.target.value)}
              placeholder="18:30"
            />
            <Input
              label="Jam Selesai *"
              value={timeEnd}
              onChange={(e) => setTimeEnd(e.target.value)}
              placeholder="20:00"
            />
            <Select
              label="Status"
              value={status}
              onChange={(e) => setStatus(e.target.value as StudySessionStatus)}
            >
              <option value="terjadwal">Terjadwal</option>
              <option value="berlangsung">Berlangsung</option>
              <option value="selesai">Selesai</option>
              <option value="dibatalkan">Dibatalkan</option>
            </Select>
            <div className="flex items-center justify-between rounded-lg border border-slate-200 px-3.5 py-2.5">
              <span className="text-xs font-bold text-[#172033]">Publikasikan ke Portal Tamu</span>
              <Switch checked={isPublic} onChange={setIsPublic} label="Publikasikan kajian" />
            </div>
          </div>
          <Textarea
            label="Deskripsi & Ringkasan Materi"
            rows={3}
            value={description}
            onChange={(e) => setDescription(e.target.value)}
          />
        </form>
      </ModalDialog>

      <ConfirmationDialog
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={() => deleteTarget && deleteMutation.mutate(deleteTarget.id)}
        title="Hapus Jadwal Kajian?"
        message={`Hapus jadwal kajian "${deleteTarget?.title ?? ''}"?`}
        confirmLabel="Ya, Hapus"
        cancelLabel="Batal"
        isLoading={deleteMutation.isPending}
      />
    </div>
  );
};

