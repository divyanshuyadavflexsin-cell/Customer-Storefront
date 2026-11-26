'use client';

import { useRef, type ChangeEvent } from 'react';
import Image from 'next/image';
import { Spinner } from '@/components/ui/spinner';
import { useT } from '@/i18n/i18n-provider';
import { errorMessage } from '@/lib/api/types';
import { cn } from '@/lib/cn';
import { notify } from '@/lib/notify';
import { useDeleteVendorDocument, useUploadVendorDocument } from '../hooks';
import type { VendorDocument, VendorDocumentType } from '../types';

const MAX_DOCUMENTS_PER_TYPE = 5;
/** Panama accepts files up to 5 MB, India up to 10 MB. */
export type MaxFileMb = 5 | 10;
/** "jpeg,jpg" need their dots, or browsers ignore them and JPEGs can't be picked. */
const ACCEPTED_FILES = '.pdf,.png,.tiff,.tif,.jpeg,.jpg';

interface DocumentUploadProps {
  userId: string | null;
  type: VendorDocumentType;
  /** Already translated button text, e.g. "Upload utility bill". */
  label: string;
  /** Uploaded files of this type (get-documents). */
  documents: VendorDocument[];
  /** Server count of this type, used for the 5-file limit. */
  count: number;
  /** Opens the criteria popup for this type. */
  onShowInstructions: () => void;
  /** Largest accepted file. */
  maxFileMb: MaxFileMb;
  className?: string;
}

/** One document type of the verification step: upload button, criteria icon and the uploaded files with a remove "X". */
export function DocumentUpload({ userId, type, label, documents, count, onShowInstructions, maxFileMb, className }: DocumentUploadProps) {
  const t = useT();
  const inputRef = useRef<HTMLInputElement>(null);
  const upload = useUploadVendorDocument(userId);
  const remove = useDeleteVendorDocument(userId);

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    // Reset so picking the same file again still fires a change.
    event.target.value = '';
    if (!file) return;
    if (file.size > maxFileMb * 1024 * 1024) {
      void notify.toast(maxFileMb === 10 ? t('File size exceeds 10 MB.') : t('File size exceeds 5 MB'), 'error');
      return;
    }
    if (count >= MAX_DOCUMENTS_PER_TYPE) {
      void notify.toast(t('You have reached the maximum limit to upload.'), 'error');
      return;
    }
    upload.mutate(
      { type, file },
      {
        onSuccess: (response) => void notify.toast(response.message),
        onError: (error) => void notify.toast(errorMessage(error), 'error'),
      },
    );
  };

  const onRemove = (id: number) =>
    remove.mutate(id, {
      onSuccess: (response) => void notify.toast(response.message),
      onError: (error) => void notify.toast(errorMessage(error), 'error'),
    });

  return (
    <div className={cn('flex flex-wrap gap-[5px]', className)}>
      <input ref={inputRef} type="file" accept={ACCEPTED_FILES} onChange={onFile} className="hidden" />
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={upload.isPending}
        className="mt-[5px] inline-flex w-[400px] max-w-[calc(100%-35px)] cursor-pointer items-center justify-center gap-2 rounded-[25px] border border-black bg-white px-3 py-2.5 text-sm leading-5 text-black focus:outline-none disabled:cursor-wait max-[572px]:text-[11.7px]"
      >
        {label}
        {upload.isPending && <Spinner className="size-4" />}
      </button>
      <button type="button" onClick={onShowInstructions} aria-label={t('Instructions')} className="relative top-4 h-[30px] cursor-pointer">
        <Image src="/images/vendor/alert.png" alt="" width={30} height={30} />
      </button>
      {documents.map((document) => (
        <div key={document.id} className="relative mt-[5px] w-[400px] max-w-[calc(100%-35px)] border border-dotted border-black bg-white px-3 py-2.5">
          <span className="break-all">{document.filename}</span>
          <button
            type="button"
            onClick={() => onRemove(document.id)}
            disabled={remove.isPending}
            aria-label={`${t('Remove')} ${document.filename}`}
            className="absolute top-1/2 -right-7 -translate-y-1/2 cursor-pointer text-lg text-[#f00] disabled:cursor-wait"
          >
            X
          </button>
        </div>
      ))}
    </div>
  );
}
