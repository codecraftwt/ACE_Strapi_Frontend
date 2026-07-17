export default function SemesterTabs({ groups, activeId, onSelect }) {
  if (groups.length <= 1) return null;

  return (
    <div className="sy-sem-tabs-wrap">
      <div className="sy-sem-tabs" role="tablist" aria-label="Semester selector">
        {groups.map((g) => {
          const isActive = activeId === g.id;
          return (
            <button
              key={g.id}
              role="tab"
              aria-selected={isActive}
              className={`sy-sem-tab ${isActive ? "sy-sem-tab--active" : ""}`}
              onClick={() => onSelect(g.id)}
            >
              <span className="sy-sem-tab-name">{g.semester}</span>
              <span className="sy-sem-tab-meta">
                {g.items.length} Subject{g.items.length !== 1 ? "s" : ""}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}
