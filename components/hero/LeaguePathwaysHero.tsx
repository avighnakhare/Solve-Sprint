import Link from "next/link";

const pathways = [
  {
    number: "01",
    audience: "Student teams",
    description:
      "Find a real challenge, build with your team, and leave with work you can actually show.",
    steps: ["Form a team", "Build a solution", "Earn feedback and points"],
    cta: "Explore challenges",
    href: "/challenges",
    tone: "student"
  },
  {
    number: "02",
    audience: "Host organizations",
    description:
      "Turn a real organizational problem into a focused student sprint. Manage submissions, judging, and recognition in one place.",
    steps: ["Publish a brief", "Review submissions", "Recognize standout work"],
    cta: "Host a challenge",
    href: "/organization/signup",
    tone: "host"
  }
] as const;

export function LeaguePathwaysHero() {
  return (
    <section className="league-hero" aria-labelledby="league-hero-title">
      <div className="league-sunrise" aria-hidden="true" />

      <div className="league-hero__shell">
        <div className="league-hero__intro">
          <p className="league-hero__label">
            <span aria-hidden="true" />
            How the league works
          </p>

          <div className="league-hero__copy">
            <h1 id="league-hero-title">
              <span>One real brief.</span>
              <span>Two sides of the sprint.</span>
            </h1>
            <p>
              Students build work worth showing. Organizations discover how young people approach real problems.
            </p>
          </div>
        </div>

        <div className="league-pathways" aria-label="League pathways">
          {pathways.map((pathway) => (
            <article
              key={pathway.number}
              className={`league-pathway league-pathway--${pathway.tone}`}
            >
              <header className="league-pathway__header">
                <div className="league-pathway__number" aria-label={`Pathway ${pathway.number}`}>
                  <span>Pathway</span>
                  <strong>{pathway.number}</strong>
                </div>
                <div>
                  <h2>{pathway.audience}</h2>
                  <p>{pathway.description}</p>
                </div>
              </header>

              <div className="league-process">
                <p className="league-process__label">Sprint sequence</p>
                <ol className="league-process__track">
                  {pathway.steps.map((step) => (
                    <li key={step}>{step}</li>
                  ))}
                </ol>
              </div>

              <Link className="league-pathway__cta" href={pathway.href}>
                <span>{pathway.cta}</span>
                <span className="league-pathway__arrow" aria-hidden="true">&rarr;</span>
              </Link>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
