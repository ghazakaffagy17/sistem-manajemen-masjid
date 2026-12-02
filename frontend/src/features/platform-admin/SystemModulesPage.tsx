import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { BellRing, Boxes, CheckCircle2, Layers, Plus } from 'lucide-react';
import { Link } from 'react-router-dom';
import { EmptyStateView } from '@/components/common/EmptyStateView';
import { ModalDialog } from '@/components/common/ModalDialog';
import { PageSkeleton } from '@/components/common/PageSkeleton';
import { SearchFilterBar } from '@/components/common/SearchFilterBar';
import { StatusBadge } from '@/components/common/StatusBadge';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';
import { Select } from '@/components/ui/Select';
import { Textarea } from '@/components/ui/Textarea';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { moduleService } from '@/services/endpoints/moduleService';
import { useAppStore } from '@/stores/useAppStore';
import type { SystemModule } from '@/types';
import { enrichSystemModule } from '@/utils/moduleCatalog';

const MODULE_CATEGORIES = [
  'Operasional Masjid',
  'Keuangan & Sosial',
  'Dakwah & Jamaah',
  'Edukasi',
  'Layanan Jamaah',
  'Lainnya',
];

export const SystemModulesPage: React.FC = () => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [modules, setModules] = useState<SystemModule[]>([]);
  const [pendingRequests, setPendingRequests] = useState(0);
  const [isLoading, setIsLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');

  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [newName, setNewName] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newCategory, setNewCategory] = useState(MODULE_CATEGORIES[0]);
  const [newDesc, setNewDesc] = useState('');
  const [createError, setCreateError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const loadData = useCallback(async () => {
    setIsLoading(true);
    setErrorMessage(null);
    try {
      const [list, reqRes] = await Promise.all([
        moduleService.list(),
        moduleService.listRequests('PENDING').catch(() => ({ items: [], pending_count: 0 })),
      ]);
      setModules(list);
      setPendingRequests(reqRes.pending_count);
    } catch (error) {
      setErrorMessage(extractErrorMessage(error));
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadData();
  }, [loadData]);

  const categories = useMemo(() => {
    const unique = new Set(modules.map((m) => m.category || 'Umum'));
    return ['all', ...Array.from(unique)];
  }, [modules]);

  const filteredModules = useMemo(() => {
    const q = search.trim().toLowerCase();
    return modules.filter((m) => {
      const catOk = categoryFilter === 'all' || (m.category || 'Umum') === categoryFilter;
      const textOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.description.toLowerCase().includes(q) ||
        m.code.toLowerCase().includes(q);
      return catOk && textOk;
    });
  }, [modules, search, categoryFilter]);

  const handleCreateModule = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (newName.trim().length < 3) {
      setCreateError('Nama modul wajib diisi minimal 3 karakter.');
      return;
    }
    setIsSubmitting(true);
    setCreateError(null);
    try {
      const created = await moduleService.createModule({
        name: newName.trim(),
        code: newCode.trim() || undefined,
        category: newCategory,
        description: newDesc.trim() || `Modul ${newName.trim()} untuk masjid terdaftar.`,
      });
      pushToast(`Modul "${created.name}" berhasil ditambahkan.`, 'success');
      setIsCreateOpen(false);
      await loadData();
    } catch (error) {
      setCreateError(extractErrorMessage(error));
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) return <PageSkeleton />;

  return (
    <div className="w-full space-y-6">
      {pendingRequests > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-amber-300 bg-amber-50 p-4 shadow-xs">
          <div className="flex items-center gap-3">
            <BellRing className="h-5 w-5 text-amber-700" />
            <p className="text-xs font-semibold text-amber-950">
              Ada {pendingRequests} permintaan tambahan modul dari Admin Masjid yang menunggu ditinjau.
            </p>
          </div>
          <Link
            to="/platform/module-config"
            className="rounded-lg bg-amber-600 px-3 py-1.5 text-xs font-bold text-white transition hover:bg-amber-700"
          >
            Tinjau Permintaan Modul
          </Link>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-slate-200 bg-white p-5 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
            <Layers className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold text-[#172033]">Katalog Modul Sistem IMARUNA</h2>
            <p className="text-xs text-[#64748B]">
              Daftar modul inti dan opsional yang dapat diaktifkan oleh masjid mitra maupun ditambah oleh Admin Platform.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge label={`${modules.length} Modul Terdaftar`} tone="info" />
          <Button
            type="button"
            variant="primary"
            onClick={() => {
              setNewName('');
              setNewCode('');
              setNewCategory(MODULE_CATEGORIES[0]);
              setNewDesc('');
              setCreateError(null);
              setIsCreateOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Tambah Modul Baru
          </Button>
        </div>
      </div>

      <SearchFilterBar
        searchQuery={search}
        onSearchChange={setSearch}
        searchPlaceholder="Cari nama modul, kode, atau deskripsi..."
        filters={
          <Select
            aria-label="Filter Kategori Modul"
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="min-w-[180px]"
          >
            {categories.map((c) => (
              <option key={c} value={c}>
                {c === 'all' ? 'Semua Kategori' : c}
              </option>
            ))}
          </Select>
        }
      />

      {errorMessage ? (
        <EmptyStateView
          title="Gagal memuat katalog modul"
          description={errorMessage}
          actionLabel="Coba Lagi"
          onAction={loadData}
        />
      ) : filteredModules.length === 0 ? (
        <EmptyStateView
          title="Modul tidak ditemukan"
          description="Coba gunakan kata kunci pencarian lain."
        />
      ) : (
        <div className="grid w-full grid-cols-1 gap-5 md:grid-cols-2 lg:grid-cols-3">
          {filteredModules.map((mod) => {
            const enriched = enrichSystemModule(mod);
            return (
              <div
                key={mod.id}
                className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-xs transition hover:border-[#0B5137]/40"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E8F4ED] text-[#0B5137]">
                      <Boxes className="h-5 w-5" />
                    </span>
                    <StatusBadge label={mod.category || 'Operasional'} tone="neutral" />
                  </div>
                  <h3 className="mt-4 text-base font-extrabold text-[#172033]">{mod.name}</h3>
                  <p className="mt-1 text-xs leading-relaxed text-[#64748B]">{mod.description}</p>
                  {enriched.features_included.length > 0 && (
                    <ul className="mt-4 space-y-1.5 border-t border-slate-100 pt-3">
                      {enriched.features_included.map((feat, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-xs text-[#64748B]">
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#0B5137]" />
                          <span>{feat}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
                <div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3 text-xs">
                  <span className="font-mono font-semibold text-[#64748B]">{mod.code}</span>
                  <StatusBadge label="Aktif di Platform" tone="success" />
                </div>
              </div>
            );
          })}
        </div>
      )}

      <ModalDialog
        open={isCreateOpen}
        onClose={() => !isSubmitting && setIsCreateOpen(false)}
        title="Tambah Modul Sistem Baru"
        subtitle="Tambahkan modul baru agar tersedia pada menu Konfigurasi Modul masjid."
        size="md"
        footer={
          <>
            <Button
              type="button"
              variant="outline"
              onClick={() => setIsCreateOpen(false)}
              disabled={isSubmitting}
            >
              Batal
            </Button>
            <Button type="submit" form="catalog-create-module-form" variant="primary" isLoading={isSubmitting}>
              Simpan Modul
            </Button>
          </>
        }
      >
        <form id="catalog-create-module-form" onSubmit={handleCreateModule} className="space-y-4">
          {createError && (
            <div className="rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
              {createError}
            </div>
          )}
          <Input
            label="Nama Modul *"
            placeholder="Contoh: Manajemen Kurban & Aqiqah"
            value={newName}
            onChange={(e) => setNewName(e.target.value)}
            required
          />
          <Input
            label="Kode Modul (Opsional)"
            placeholder="Otomatis dari nama jika dikosongkan"
            value={newCode}
            onChange={(e) => setNewCode(e.target.value.toUpperCase())}
          />
          <Select
            label="Kategori Modul *"
            value={newCategory}
            onChange={(e) => setNewCategory(e.target.value)}
          >
            {MODULE_CATEGORIES.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </Select>
          <Textarea
            label="Deskripsi Singkat"
            placeholder="Jelaskan kegunaan modul ini bagi masjid..."
            rows={3}
            value={newDesc}
            onChange={(e) => setNewDesc(e.target.value)}
          />
        </form>
      </ModalDialog>
    </div>
  );
};
