// Placeholder screen until each phase fills it in.
export function Empty({ title, note }: { title: string; note: string }) {
  return (
    <>
      <h1 className="large-title">{title}</h1>
      <div className="glass group">
        <div className="row footnote">{note}</div>
      </div>
    </>
  );
}
