"use client";

import React, { useState } from "react";
import { Eye, EyeOff, KeyRound, Layers, Lock, ShieldCheck, Unlock } from "lucide-react";
import { FileUpload, type ValidatedFileEntry } from "@/components/tools/FileUpload";
import { FileList } from "@/components/tools/FileList";
import { ProcessingStatus } from "@/components/tools/ProcessingStatus";
import { ResultPreview } from "@/components/tools/ResultPreview";
import { Alert } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { usePdfToolState } from "@/hooks/usePdfToolState";
import {
  changePdfPassword,
  flattenPdfForm,
  protectPdfWithPassword,
  restrictPdfPermissions,
  unlockPdfWithPassword,
} from "@/lib/pdf/pdf-ops-sec-meta";
import { stripPdfExtension } from "@/lib/utils/format";

export type SecurityToolMode = "flatten" | "protect" | "unlock" | "change-password" | "restrict";

export function SecurityTools({ mode }: { mode: SecurityToolMode }) {
  const {
    files,
    setFiles,
    state,
    setState,
    progress,
    statusMessage,
    errorMessage,
    output,
    resetAll,
    setValidationError,
    runProcessor,
  } = usePdfToolState();

  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [currentPassword, setCurrentPassword] = useState("");
  const [ownerPassword, setOwnerPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);

  // Restrict permissions checkboxes
  const [allowPrinting, setAllowPrinting] = useState(false);
  const [allowCopying, setAllowCopying] = useState(false);
  const [allowModifying, setAllowModifying] = useState(false);
  const [allowAnnotating, setAllowAnnotating] = useState(false);
  const [allowForms, setAllowForms] = useState(false);

  const handleReset = () => {
    setPassword("");
    setConfirmPassword("");
    setCurrentPassword("");
    setOwnerPassword("");
    resetAll();
  };

  const handleRun = () => {
    if (!files[0]) return;
    const file = files[0].file;
    const base = stripPdfExtension(file.name);

    void runProcessor("Processing PDF security operation locally...", async () => {
      const bytes = new Uint8Array(await file.arrayBuffer());

      if (mode === "flatten") {
        const res = await flattenPdfForm(bytes);
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-flattened.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          summary:
            res.flattenedFieldCount > 0
              ? `Flattened ${res.flattenedFieldCount} AcroForm fields`
              : "No interactive AcroForm fields found; saved clean copy",
          previewUrl: URL.createObjectURL(blob),
        };
      }

      if (mode === "protect") {
        if (!password) throw new Error("Please enter a document open password.");
        if (password !== confirmPassword) throw new Error("Passwords do not match.");
        const res = await protectPdfWithPassword(bytes, {
          userPassword: password,
          ownerPassword: ownerPassword || password,
        });
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-protected.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          summary: "Encrypted locally with AES-256",
        };
      }

      if (mode === "unlock") {
        if (!password) throw new Error("Please enter the authorized document password.");
        const res = await unlockPdfWithPassword(bytes, password);
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-unlocked.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          summary: "Password protection removed cleanly",
          previewUrl: URL.createObjectURL(blob),
        };
      }

      if (mode === "change-password") {
        if (!currentPassword) throw new Error("Please enter the current password.");
        if (!password) throw new Error("Please enter the new password.");
        if (password !== confirmPassword) throw new Error("New passwords do not match.");
        const res = await changePdfPassword(
          bytes,
          currentPassword,
          password,
          ownerPassword || password
        );
        const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
        return {
          blob,
          filename: `${base}-reprotected.pdf`,
          mimeType: "application/pdf",
          sizeBytes: blob.size,
          pageCount: res.pageCount,
          summary: "Password updated and re-encrypted with AES-256",
        };
      }

      // restrict
      if (!ownerPassword) throw new Error("Please set an owner password to lock permissions.");
      const res = await restrictPdfPermissions(bytes, {
        ownerPassword,
        userPassword: password || undefined,
        permissions: {
          printing: allowPrinting ? "highResolution" : false,
          copying: allowCopying,
          modifying: allowModifying,
          annotating: allowAnnotating,
          fillingForms: allowForms,
          contentAccessibility: true,
          documentAssembly: allowModifying,
        },
      });
      const blob = new Blob([res.bytes as Uint8Array<ArrayBuffer>], { type: "application/pdf" });
      return {
        blob,
        filename: `${base}-restricted.pdf`,
        mimeType: "application/pdf",
        sizeBytes: blob.size,
        pageCount: res.pageCount,
        summary: "Applied AES-256 permission restrictions",
      };
    });
  };

  return (
    <div className="space-y-6">
      {(mode === "unlock" || mode === "change-password") && (
        <Alert variant="info" title="Authorized Password Required">
          Passwords are processed strictly in your browser memory and are never logged or
          transmitted. This tool does not bypass or crack unknown passwords.
        </Alert>
      )}

      {mode === "restrict" && (
        <Alert variant="info" title="About PDF Permission Flags">
          Standard-compliant PDF readers enforce printing, copying, and editing restrictions via
          AES-256 owner encryption. Permission flags cannot prevent OS-level screenshots.
        </Alert>
      )}

      <FileUpload
        onFilesSelected={(entries: ValidatedFileEntry[]) => {
          setFiles([entries[0]]);
          setState("selected");
        }}
        onValidationError={setValidationError}
      />

      {files.length > 0 && (
        <div className="space-y-5">
          <FileList files={files} onRemove={handleReset} />

          {mode !== "flatten" && (
            <div className="space-y-4 rounded-2xl border border-slate-200 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center justify-between">
                <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Encryption Credentials (never logged)
                </span>
                <button
                  type="button"
                  onClick={() => setShowPwd((s) => !s)}
                  className="inline-flex items-center gap-1 text-xs font-medium text-indigo-600 dark:text-indigo-400 cursor-pointer"
                >
                  {showPwd ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  <span>{showPwd ? "Hide" : "Show"} passwords</span>
                </button>
              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {mode === "change-password" && (
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Current Password</label>
                    <input
                      type={showPwd ? "text" : "password"}
                      value={currentPassword}
                      onChange={(e) => setCurrentPassword(e.target.value)}
                      autoComplete="off"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                )}

                {mode === "restrict" && (
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Owner / Admin Password (required)
                    </label>
                    <input
                      type={showPwd ? "text" : "password"}
                      value={ownerPassword}
                      onChange={(e) => setOwnerPassword(e.target.value)}
                      autoComplete="new-password"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold mb-1.5">
                    {mode === "unlock"
                      ? "Authorized Document Password"
                      : mode === "change-password"
                      ? "New Document Password"
                      : mode === "restrict"
                      ? "Optional Open Password (leave blank to allow viewing without password)"
                      : "Document Open Password"}
                  </label>
                  <input
                    type={showPwd ? "text" : "password"}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    autoComplete="new-password"
                    className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                  />
                </div>

                {(mode === "protect" || mode === "change-password") && (
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">Confirm Password</label>
                    <input
                      type={showPwd ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      autoComplete="new-password"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                )}

                {mode === "protect" && (
                  <div>
                    <label className="block text-xs font-semibold mb-1.5">
                      Optional Separate Owner Password
                    </label>
                    <input
                      type={showPwd ? "text" : "password"}
                      value={ownerPassword}
                      onChange={(e) => setOwnerPassword(e.target.value)}
                      placeholder="Defaults to open password if empty"
                      autoComplete="new-password"
                      className="h-10 w-full rounded-xl border border-slate-200 bg-white px-3 text-sm dark:border-slate-700 dark:bg-slate-900"
                    />
                  </div>
                )}
              </div>

              {mode === "restrict" && (
                <div className="pt-2">
                  <p className="text-xs font-semibold mb-2">Allowed Permissions for Readers:</p>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 lg:grid-cols-3 text-sm">
                    {[
                      ["Allow Printing", allowPrinting, setAllowPrinting],
                      ["Allow Copying Text & Images", allowCopying, setAllowCopying],
                      ["Allow Modifying Content", allowModifying, setAllowModifying],
                      ["Allow Annotations", allowAnnotating, setAllowAnnotating],
                      ["Allow Filling Forms", allowForms, setAllowForms],
                    ].map(([label, val, setter]) => (
                      <label key={String(label)} className="flex items-center gap-2 cursor-pointer">
                        <input
                          type="checkbox"
                          checked={Boolean(val)}
                          onChange={(e) => (setter as React.Dispatch<React.SetStateAction<boolean>>)(e.target.checked)}
                          className="h-4 w-4 rounded"
                        />
                        <span>{String(label)}</span>
                      </label>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          <Button size="lg" disabled={state === "processing"} onClick={handleRun}>
            {mode === "flatten" ? (
              <Layers className="h-4 w-4" />
            ) : mode === "protect" ? (
              <Lock className="h-4 w-4" />
            ) : mode === "unlock" ? (
              <Unlock className="h-4 w-4" />
            ) : mode === "change-password" ? (
              <KeyRound className="h-4 w-4" />
            ) : (
              <ShieldCheck className="h-4 w-4" />
            )}
            <span>
              {mode === "flatten"
                ? "Flatten PDF Form"
                : mode === "protect"
                ? "Protect PDF (AES-256)"
                : mode === "unlock"
                ? "Unlock PDF"
                : mode === "change-password"
                ? "Change Password"
                : "Apply Restrictions"}
            </span>
          </Button>
        </div>
      )}

      <ProcessingStatus state={state} message={statusMessage} progress={progress} errorMessage={errorMessage} />
      {output && <ResultPreview output={output} onReset={handleReset} />}
    </div>
  );
}
