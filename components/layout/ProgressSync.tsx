"use client";
import { useEffect } from "react";
import { useMe } from "@/lib/progress/account";
import { startSync, stopSync } from "@/lib/progress/sync";

/** Talaba tizimga kirgan bo'lsa, progressni avtomatik serverga sinxronlaydi. */
export default function ProgressSync() {
  const me = useMe();
  const id = me?.approved ? me.id : undefined;
  useEffect(() => {
    if (!id) return;
    startSync(id);
    return () => stopSync();
  }, [id]);
  return null;
}
