"use client";

import { useRef, useState } from "react";

interface UploadError {
  message: string;
  details?: { row: number; message: string }[];
}

interface CsvUploadZoneProps {
  variant: "empty" | "compact";
  onUploaded: () => void;
  onError: (error: UploadError) => void;
}

export default function CsvUploadZone({
  variant,
  onUploaded,
  onError,
}: CsvUploadZoneProps) {
  const [isDragging, setIsDragging] = useState(false);
  const [uploading, setUploading] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  async function handleFile(file: File) {
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await fetch("/api/upload", {
        method: "POST",
        body: formData,
      });
      const body = await res.json();
      if (!res.ok) {
        onError({
          message: body.error ?? "アップロードに失敗しました",
          details: body.details,
        });
        return;
      }
      onUploaded();
    } catch {
      onError({ message: "通信エラーが発生しました。もう一度お試しください。" });
    } finally {
      setUploading(false);
    }
  }

  function onDrop(e: React.DragEvent) {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  }

  function onSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  }

  const hiddenInput = (
    <input
      ref={inputRef}
      type="file"
      accept=".csv"
      className="hidden"
      onChange={onSelect}
    />
  );

  if (variant === "compact") {
    return (
      <>
        {hiddenInput}
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="min-h-[44px] shrink-0 rounded-lg bg-white px-5 text-sm font-semibold text-[var(--brand-navy)] shadow-sm transition hover:bg-white/90 disabled:opacity-60"
        >
          {uploading ? "アップロード中..." : "CSVアップロード"}
        </button>
      </>
    );
  }

  return (
    <div
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={onDrop}
      className={`flex flex-col items-center justify-center rounded-2xl border-2 border-dashed p-16 text-center transition ${
        isDragging
          ? "border-[var(--brand-navy)] bg-[var(--brand-navy)]/5"
          : "border-[var(--baseline)] bg-[var(--surface-1)]"
      }`}
    >
      {hiddenInput}
      <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[var(--brand-navy)]/10 text-2xl text-[var(--brand-navy)]">
        ⬆
      </span>
      <h2 className="mt-5 text-lg font-semibold text-[var(--text-primary)]">
        売上データのCSVをアップロード
      </h2>
      <p className="mt-2 max-w-sm text-sm text-[var(--text-secondary)]">
        ファイルをここにドラッグ&ドロップするか、下のボタンから選択してください。
      </p>
      <button
        type="button"
        onClick={() => inputRef.current?.click()}
        disabled={uploading}
        className="mt-6 min-h-[44px] rounded-lg bg-[var(--brand-navy)] px-6 text-sm font-semibold text-white transition hover:opacity-90 disabled:opacity-60"
      >
        {uploading ? "アップロード中..." : "CSVファイルを選択"}
      </button>
      <ol className="mt-8 flex flex-col gap-2 text-left text-sm text-[var(--text-secondary)] sm:flex-row sm:gap-6">
        <li className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-navy)] text-xs font-semibold text-white">
            1
          </span>
          売上データのCSVファイルを用意する
        </li>
        <li className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-navy)] text-xs font-semibold text-white">
            2
          </span>
          ここにアップロードする
        </li>
        <li className="flex items-center gap-2">
          <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-[var(--brand-navy)] text-xs font-semibold text-white">
            3
          </span>
          自動で売上分析が表示される
        </li>
      </ol>
    </div>
  );
}
