// Shown the moment a tab is tapped, while its data loads.
export default function Loading() {
  return (
    <div aria-busy="true" aria-label="Loading">
      <div className="skel" style={{ width: "45%", height: 38, marginBottom: 24 }} />
      <div className="glass group">
        {[0, 1, 2].map((i) => (
          <div key={i} className="row"><div className="skel" style={{ width: `${60 - i * 12}%`, height: 16 }} /></div>
        ))}
      </div>
    </div>
  );
}
