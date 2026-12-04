import { IdleLock } from "@/components/IdleLock";
import { TabBar } from "@/components/TabBar";
export default function AppLayout({ children }: LayoutProps<"/">) {
  return (
    <>
      <main className="screen">{children}</main>
      <TabBar />
      <IdleLock />
    </>
  );
}
