import { Empty } from "@/components/Empty";
import { lock } from "@/lib/actions";

export default function Page() {
  return (
    <>
      <form action={lock} style={{ position: "absolute", top: "calc(12px + env(safe-area-inset-top))", right: 20 }}>
        <button className="head-btn">Lock</button>
      </form>
      <Empty title="Home" note="Net worth and this month arrive in Phase 4." />
    </>
  );
}
