import React, { useEffect, useState } from 'react';
import { useMutation } from '@tanstack/react-query';
import { ModalDialog } from '@/components/common/ModalDialog';
import { Button } from '@/components/ui/Button';
import { Textarea } from '@/components/ui/Textarea';
import { mosquesApi } from '@/lib/api/mosques-api';
import { rejectRegistrationSchema } from '@/lib/schemas/mosques.schema';
import type { MosqueRegistrationRequest } from '@/lib/types/mosques';
import { extractErrorMessage } from '@/services/api/axiosClient';
import { useAppStore } from '@/stores/useAppStore';

interface RejectRequestDialogProps {
  isOpen: boolean;
  request: MosqueRegistrationRequest | null;
  onClose: () => void;
  onSuccess: () => void;
}

export const RejectRequestDialog: React.FC<RejectRequestDialogProps> = ({
  isOpen,
  request,
  onClose,
  onSuccess,
}) => {
  const pushToast = useAppStore((s) => s.pushToast);
  const [reason, setReason] = useState('');
  const [reasonError, setReasonError] = useState<string | undefined>(undefined);

  useEffect(() => {
    if (isOpen) {
      setReason('');
      setReasonError(undefined);
    }
  }, [isOpen, request]);

  const mutation = useMutation({
    mutationFn: ({ requestId, rejectReason }: { requestId: string; rejectReason?: string }) =>
      mosquesApi.rejectRegistrationRequest(requestId, rejectReason),
    onSuccess: () => {
      pushToast('Permohonan pendaftaran masjid ditolak.', 'info');
      onSuccess();
      onClose();
    },
    onError: (err: unknown) => {
      pushToast(extractErrorMessage(err, 'Gagal menolak pendaftaran masjid.'), 'error');
    },
  });

  const handleConfirmReject = () => {
    if (!request) return;
    const parsed = rejectRegistrationSchema.safeParse({ reason });
    if (!parsed.success) {
      const msg = parsed.error.issues[0]?.message ?? 'Alasan penolakan tidak valid.';
      setReasonError(msg);
      pushToast(msg, 'error');
      return;
    }

    mutation.mutate({
      requestId: request.id,
      rejectReason: parsed.data.reason,
    });
  };

  return (
    <ModalDialog
      open={isOpen}
      onClose={onClose}
      title="Tolak Pendaftaran Masjid"
      subtitle={`Permohonan: ${request?.mosque_name ?? ''} • ${request?.admin_email ?? ''}`}
      size="md"
      footer={
        <div className="flex justify-end gap-2">
          <Button variant="outline" onClick={onClose} disabled={mutation.isPending}>
            Batal
          </Button>
          <Button
            variant="danger"
            isLoading={mutation.isPending}
            onClick={handleConfirmReject}
          >
            Tolak Pendaftaran
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        <p className="text-sm text-[#64748B]">
          Apakah Anda yakin ingin menolak permohonan pendaftaran masjid ini? Calon takmir tidak akan dapat login ke sistem.
        </p>
        <Textarea
          label="Alasan Penolakan (Opsional)"
          rows={3}
          value={reason}
          onChange={(e) => {
            setReason(e.target.value);
            if (reasonError) setReasonError(undefined);
          }}
          error={reasonError}
          placeholder="Tuliskan catatan atau alasan penolakan untuk arsip platform..."
        />
      </div>
    </ModalDialog>
  );
};

