"use client";
import { useCallback, useEffect, useState } from "react";
import { api } from "@/lib/account";
import type { Overview } from "@/lib/dashboardTypes";
import AdminLogin from "./AdminLogin";
import StudentsTab from "./StudentsTab";
import AssignmentsTab from "./AssignmentsTab";
import GroupsTab from "./GroupsTab";
import LessonsTab from "./LessonsTab";
import PaymentsTab from "./PaymentsTab";
import SettingsTab from "./SettingsTab";
import MaterialsTab from "./MaterialsTab";
import TeachersTab from "./TeachersTab";
import TracksTab from "./TracksTab";

type Tab = "students" | "lessons" | "tracks" | "materials" | "assignments" | "groups" | "payments" | "teachers" | "settings";

export default function Dashboard() {
  const [data, setData] = useState<Overview | null>(null);
  const [state, setState] = useState<"loading" | "auth" | "ready" | "error">("loading");
  const [err, setErr] = useState("");
  const [tab, setTab] = useState<Tab>("students");

  const load = useCallback(async () => {
    const r = await api<Overview>("/api/admin/overview");
    if (r.status === 401) return setState("auth");
    if (!r.ok) {
      setErr(r.data.error ?? "Yuklab bo'lmadi");
      return setState("error");
    }
    setData(r.data);
    setState("ready");
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Ochiq turgan panel avtomatik yangilanib turadi
  useEffect(() => {
    if (state !== "ready") return;
    const t = setInterval(() => document.visibilityState === "visible" && load(), 60_000);
    return () => clearInterval(t);
  }, [state, load]);

  if (state === "loading") return <p style={{ color: "var(--muted)" }}>Yuklanmoqda…</p>;
  if (state === "auth") return <AdminLogin onDone={load} />;
  if (state === "error" || !data)
    return (
      <div>
        <div className="msg err">{err}</div>
        <button className="btn" onClick={load}>Qayta urinish</button>
      </div>
    );

  const owner = data.staff?.role === "owner";
  const pending = data.submissions.filter((s) => s.status === "submitted" && data.assignments.some((a) => a.id === s.assignment_id)).length;

  return (
    <div>
      <div className="row" style={{ justifyContent: "space-between", marginBottom: 6 }}>
        <div>
          <h1 style={{ margin: 0 }}>🛠️ Ustoz paneli</h1>
          {data.staff && <span className="small">{data.staff.role === "owner" ? "Administrator" : "O'qituvchi"}: <b>{data.staff.name}</b></span>}
        </div>
        <div className="row">
          <button className="btn" onClick={load}>🔄 Yangilash</button>
          <button className="btn" onClick={async () => { await api("/api/admin/logout", {}); setState("auth"); }}>Chiqish</button>
        </div>
      </div>
      {data.mode === "file" && (
        <div className="msg">⚠️ <b>Lokal sinov rejimi:</b> ma'lumotlar kompyuteringizdagi <code>.data/db.json</code> faylga yoziladi. Haqiqiy foydalanish uchun Supabase ulang (SETUP.md).</div>
      )}
      <div className="tabs" style={{ marginTop: 14 }}>
        <button className={`tab${tab === "students" ? " on" : ""}`} onClick={() => setTab("students")}>
          👥 Talabalar ({data.students.filter((s) => s.approved).length}){data.students.some((s) => !s.approved) ? ` · ⏳ ${data.students.filter((s) => !s.approved).length} ta kutmoqda` : ""}
        </button>
        <button className={`tab${tab === "lessons" ? " on" : ""}`} onClick={() => setTab("lessons")}>📚 Darslarni ochish</button>
        <button className={`tab${tab === "tracks" ? " on" : ""}`} onClick={() => setTab("tracks")}>🧱 Yo&apos;nalishlar</button>
        <button className={`tab${tab === "materials" ? " on" : ""}`} onClick={() => setTab("materials")}>🎬 Materiallar</button>
        <button className={`tab${tab === "assignments" ? " on" : ""}`} onClick={() => setTab("assignments")}>📝 Topshiriqlar{pending > 0 ? ` · ${pending} ta baholanmagan` : ""}</button>
        <button className={`tab${tab === "groups" ? " on" : ""}`} onClick={() => setTab("groups")}>🏷️ Guruhlar ({data.groups.length})</button>
        {owner && (data.students.some((s) => s.plan === "self") || data.payments.length > 0) && <button className={`tab${tab === "payments" ? " on" : ""}`} onClick={() => setTab("payments")}>
          💳 To'lovlar{data.payments.some((p) => p.status === "pending") ? ` · ⏳ ${data.payments.filter((p) => p.status === "pending").length}` : ""}
        </button>}
        {owner && <button className={`tab${tab === "teachers" ? " on" : ""}`} onClick={() => setTab("teachers")}>👩‍🏫 O'qituvchilar</button>}
        {owner && <button className={`tab${tab === "settings" ? " on" : ""}`} onClick={() => setTab("settings")}>⚙️ Sozlamalar</button>}
      </div>
      {tab === "students" && <StudentsTab data={data} reload={load} />}
      {tab === "lessons" && <LessonsTab data={data} reload={load} />}
      {tab === "assignments" && <AssignmentsTab data={data} reload={load} />}
      {tab === "groups" && <GroupsTab data={data} reload={load} />}
      {tab === "payments" && <PaymentsTab data={data} reload={load} />}
      {tab === "settings" && owner && <SettingsTab data={data} />}
      {tab === "materials" && <MaterialsTab data={data} />}
      {tab === "tracks" && <TracksTab data={data} />}
      {tab === "teachers" && owner && <TeachersTab />}
    </div>
  );
}
