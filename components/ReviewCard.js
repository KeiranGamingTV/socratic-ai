"use client";

const LEVEL_LABELS = {
  beginning: "Beginning",
  developing: "Developing",
  proficient: "Proficient",
  advanced: "Advanced",
};

const INDEPENDENCE = {
  high: "Mostly your own reasoning",
  medium: "Some hints needed",
  low: "Leaned heavily on hints",
};

export default function ReviewCard({ mode, data }) {
  if (mode === "rubric") {
    return (
      <section className="review-card">
        <h3>Rubric check</h3>
        <p className="muted small">{data.overall}</p>
        <ul className="rubric">
          {data.criteria?.map((c, i) => (
            <li key={i}>
              <div className="rubric-head">
                <strong>{c.name}</strong>
                <span className={`level level-${c.level}`}>{LEVEL_LABELS[c.level] || c.level}</span>
              </div>
              <p>{c.note}</p>
              <p className="rubric-question">{c.question}</p>
            </li>
          ))}
        </ul>
      </section>
    );
  }

  return (
    <section className="review-card summary">
      <h3>Session summary</h3>
      <p>{data.note}</p>
      {data.figuredOut?.length > 0 && (
        <>
          <h4>What you figured out</h4>
          <ul>
            {data.figuredOut.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </>
      )}
      {data.stillToDo?.length > 0 && (
        <>
          <h4>Still to think about</h4>
          <ul>
            {data.stillToDo.map((item, i) => (
              <li key={i}>{item}</li>
            ))}
          </ul>
        </>
      )}
      <h4>Your next step</h4>
      <p>{data.nextStep}</p>
      <p className="muted small">Independence: {INDEPENDENCE[data.independence] || data.independence}</p>
    </section>
  );
}