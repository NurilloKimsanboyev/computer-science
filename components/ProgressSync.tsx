"use client";
import { useEffect } from "react";
import { useMe } from "@/lib/account";
import { startSync, stopSync } from "@/lib/sync";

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
