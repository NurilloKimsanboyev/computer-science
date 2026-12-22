import Link from "next/link";

export const metadata = { title: "Sahifa topilmadi", robots: { index: false } };

export default function NotFound() {
  return (
    <div style={{ maxWidth: 560, margin: "60px auto", textAlign: "center", display: "grid", gap: 14, justifyItems: "center" }}>
      <div style={{ fontSize: "3.4rem" }} aria-hidden>🧭</div>
      <h1 style={{ margin: 0 }}>Bu sahifa topilmadi</h1>
      <p style={{ color: "var(--muted)", margin: 0 }}>
        Havola eskirgan yoki manzilda kichik xato bor. Hech qisi yo&apos;q — quyidagilardan birini tanlang.
      </p>
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center", marginTop: 6 }}>
        <Link href="/" className="btn pri">Asosiy sahifaga qaytish</Link>
        <Link href="/yonalish" className="btn">Barcha yo&apos;nalishlar</Link>
      </div>
    </div>
  );
}
