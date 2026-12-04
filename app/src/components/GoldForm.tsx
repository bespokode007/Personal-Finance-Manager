import type { GoldItem } from "@/lib/data";
import { amountInput, parseAmount } from "@/lib/money";

export function readGold(form: FormData) {
  const name = String(form.get("name") ?? "").trim();
  const grams = Number(form.get("grams"));
  const purity = String(form.get("purity"));
  const bought_on = String(form.get("bought_on") ?? "") || null;
  const paidText = String(form.get("paid") ?? "").trim();
  const paid = paidText ? parseAmount(paidText) : null;
  if (!name || name.length > 40 || !(grams > 0 && grams < 100000)) return null;
  if (purity !== "22K" && purity !== "24K") return null;
  if (bought_on && !/^\d{4}-\d{2}-\d{2}$/.test(bought_on)) return null;
  if (paidText && paid === null) return null;
  return { name, grams: Math.round(grams * 1000) / 1000, purity, bought_on, paid };
}

export function GoldForm({ action, item, error }: { action: (f: FormData) => Promise<void>; item?: GoldItem; error?: boolean }) {
  return (
    <form action={action} className="form">
      {item && <input type="hidden" name="id" value={item.id} />}
      <label className="field">
        <span>Item</span>
        <input name="name" required maxLength={40} defaultValue={item?.name} placeholder="Wedding bangles" className="input" />
      </label>
      <label className="field">
        <span>Weight (grams)</span>
        <input name="grams" inputMode="decimal" required pattern="\d+(\.\d{1,3})?" defaultValue={item?.grams} placeholder="10.5" className="input" />
      </label>
      <div className="glass seg" role="radiogroup" aria-label="Purity">
        {["22K", "24K"].map((p) => (
          <label key={p}>
            <input type="radio" name="purity" value={p} defaultChecked={(item?.purity ?? "22K") === p} />
            {p}
          </label>
        ))}
      </div>
      <label className="field">
        <span>Bought on (optional)</span>
        <input name="bought_on" type="date" defaultValue={item?.bought_on ?? ""} className="input" />
      </label>
      <label className="field">
        <span>Price paid (optional)</span>
        <input name="paid" inputMode="decimal" defaultValue={item?.paid == null ? "" : amountInput(item.paid)} placeholder="0" className="input" />
      </label>
      {error && <p role="alert" className="error">Check the name, weight and price.</p>}
      <button className="btn-primary">Save</button>
    </form>
  );
}
