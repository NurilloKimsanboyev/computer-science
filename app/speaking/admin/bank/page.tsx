import { redirect } from "next/navigation";
import { getStaff } from "@/lib/server/auth";
import { getBankInfo } from "@/lib/server/speaking/bank";
import BankEditor from "@/features/speaking/BankEditor";
import AdminTabs from "@/features/speaking/AdminTabs";

export const dynamic = "force-dynamic";
export const metadata = { title: "Speaking — savollar banki", robots: { index: false } };

export default async function Page() {
  const s = await getStaff();
  if (!s) redirect("/dashboard");
  const b = await getBankInfo(true);
  return (
    <div className="wrap">
      <AdminTabs active="bank" />
      <BankEditor initial={b.v} custom={b.custom} updatedAt={b.updatedAt} by={b.by} canEdit={s.role === "owner"} />
    </div>
  );
}
