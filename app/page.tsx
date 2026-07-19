import Link from "next/link";
import { LeaguePathwaysHero } from "@/components/hero/LeaguePathwaysHero";
import { HomeMedia, homeImages } from "@/components/home/HomeMedia";
import { publicChallengeStatuses, getChallengeCards } from "@/lib/challenges";
import { labelFor } from "@/lib/constants";
import { formatDate } from "@/lib/utils";

const founders = [
  { number: "01", name: "Avighna Khare", role: "Software Specialist & Marketer" },
  { number: "02", name: "Kavish Shah", role: "Outreach Specialist" },
  { number: "03", name: "Siddhanth Gutgutia", role: "Design Specialist" }
] as const;

const processRows = [
  {
    number: "01",
    title: "Organizations publish a focused brief",
    body: "Hosts define a real problem, the context students need, and what a finished submission should include."
  },
  {
    number: "02",
    title: "Students form a team and begin building",
    body: "Students register together, invite teammates, and turn the brief into a practical plan."
  },
  {
    number: "03",
    title: "Teams submit their finished work",
    body: "Each accepted team delivers one solution link before the challenge deadline."
  },
  {
    number: "04",
    title: "Judges review and recognize strong solutions",
    body: "Reviewers assess the work against the challenge rubric and record meaningful recognition."
  }
] as const;

const categoryGroups = [
  {
    index: "01",
    media: homeImages.categoryBusiness,
    links: [
      ["Business", "BUSINESS"],
      ["Marketing", "MARKETING"],
      ["College Outreach", "COLLEGE_OUTREACH"]
    ]
  },
  {
    index: "02",
    media: homeImages.categoryTechnology,
    links: [
      ["Product Design", "PRODUCT_DESIGN"],
      ["AI", "AI"]
    ]
  },
  {
    index: "03",
    media: homeImages.categoryImpact,
    links: [
      ["Sustainability", "SUSTAINABILITY"],
      ["Social Impact", "SOCIAL_IMPACT"]
    ]
  }
] as const;

export default async function HomePage() {
  const challenges = await getChallengeCards({
    where: { status: { in: publicChallengeStatuses } },
    orderBy: { createdAt: "desc" }
  });
  const preview = challenges.slice(0, 3);

  return (
    <>
      <LeaguePathwaysHero />

      <section className="home-founders" aria-labelledby="home-founders-title">
        <div className="home-editorial-shell home-founders__grid">
          <HomeMedia
            slot={homeImages.foundersGroup}
            sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 44vw, 500px"
            className="home-founders__media"
          />

          <div className="home-founders__story">
            <p className="home-kicker home-kicker--light">Built by students</p>
            <h2 id="home-founders-title">
              Built by students who wanted real work before college.
            </h2>
            <p className="home-founders__body">
              SolveSprint is being created by students who understand how difficult it can
              be to find meaningful experience before entering college.
            </p>

            <ol className="home-roster" aria-label="SolveSprint founding team">
              {founders.map((founder) => (
                <li key={founder.name}>
                  <span>{founder.number}</span>
                  <h3>{founder.name}</h3>
                  <p>{founder.role}</p>
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="home-process" aria-labelledby="home-process-title">
        <div className="home-editorial-shell">
          <header className="home-section-intro">
            <p className="home-kicker">Inside a sprint</p>
            <div>
              <h2 id="home-process-title">From a real brief to finished work.</h2>
              <p>
                Every challenge follows one clear sequence, so teams know what they are
                building and organizations know how the work will be reviewed.
              </p>
            </div>
          </header>

          <div className="home-process__story">
            <div className="home-process__row">
              <HomeMedia
                slot={homeImages.studentsBuilding}
                sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 55vw, 690px"
              />
              <div className="home-process__steps">
                {processRows.slice(0, 2).map((step) => (
                  <ProcessStep key={step.number} {...step} />
                ))}
              </div>
            </div>

            <div className="home-process__row home-process__row--reverse">
              <div className="home-process__steps">
                {processRows.slice(2).map((step) => (
                  <ProcessStep key={step.number} {...step} />
                ))}
              </div>
              <HomeMedia
                slot={homeImages.submissionReview}
                sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 55vw, 690px"
              />
            </div>
          </div>
        </div>
      </section>

      <section className="home-audiences" aria-labelledby="home-audiences-title">
        <div className="home-editorial-shell">
          <h2 id="home-audiences-title" className="sr-only">
            SolveSprint for students and organizations
          </h2>

          <article className="home-audience">
            <HomeMedia
              slot={homeImages.studentProject}
              sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 46vw, 480px"
            />
            <div className="home-audience__copy">
              <p className="home-kicker">For students</p>
              <h3>Build something you can explain, defend, and show.</h3>
              <p>
                A finished sprint gives your team more than participation. It gives you a
                real problem, a documented approach, and work you can discuss with confidence.
              </p>
              <BenefitRows
                items={[
                  "Build evidence for a portfolio",
                  "Work with a committed team",
                  "Receive feedback and recognition"
                ]}
              />
              <Link className="home-text-link" href="/student/signup">
                Join as a student <span aria-hidden="true">→</span>
              </Link>
            </div>
          </article>

          <article className="home-audience home-audience--reverse">
            <div className="home-audience__copy">
              <p className="home-kicker">For organizations</p>
              <h3>See how young people approach a problem you actually have.</h3>
              <p>
                Turn one focused organizational question into a structured student sprint,
                with submissions and review kept in one dependable flow.
              </p>
              <BenefitRows
                items={[
                  "Publish a clearly scoped challenge",
                  "Review student perspectives",
                  "Recognize thoughtful solutions"
                ]}
              />
              <Link className="home-text-link" href="/organization/signup">
                Host a challenge <span aria-hidden="true">→</span>
              </Link>
            </div>
            <HomeMedia
              slot={homeImages.organizationBrief}
              sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 46vw, 480px"
            />
          </article>
        </div>
      </section>

      <section className="home-categories" aria-labelledby="home-categories-title">
        <div className="home-editorial-shell">
          <header className="home-section-intro home-section-intro--dark">
            <p className="home-kicker home-kicker--light">Challenge fields</p>
            <div>
              <h2 id="home-categories-title">Different disciplines. The same expectation: make it real.</h2>
              <p>
                Browse focused prompts across business, technology, design, outreach, and impact.
              </p>
            </div>
          </header>

          <div className="home-category-grid">
            {categoryGroups.map((group) => (
              <article className="home-category" key={group.index}>
                <HomeMedia
                  slot={group.media}
                  sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 31vw, 380px"
                />
                <div className="home-category__caption">
                  <span>{group.index}</span>
                  <ul>
                    {group.links.map(([label, value]) => (
                      <li key={value}>
                        <Link href={`/challenges?category=${value}`}>
                          {label} <span aria-hidden="true">→</span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="home-product" aria-labelledby="home-product-title">
        <div className="home-editorial-shell home-product__grid">
          <div className="home-product__copy">
            <p className="home-kicker">Earned recognition</p>
            <h2 id="home-product-title">Strong work deserves a real finish.</h2>
            <p>
              Every sprint ends with review, useful feedback, and recognition for the
              teams that approached the brief with clarity and care.
            </p>
            <Link className="home-text-link" href="/challenges">
              Find your next challenge <span aria-hidden="true">→</span>
            </Link>
          </div>
          <figure className="home-product__figure">
            <HomeMedia
              slot={homeImages.recognition}
              sizes="(max-width: 767px) calc(100vw - 32px), (max-width: 1023px) 62vw, 790px"
            />
            <figcaption>Recognition follows the work—not the other way around.</figcaption>
          </figure>
        </div>
      </section>

      <section className="home-live" aria-labelledby="home-live-title">
        <div className="home-editorial-shell">
          <header className="home-live__header">
            <div>
              <p className="home-kicker">Live directory</p>
              <h2 id="home-live-title">Public challenges, directly from SolveSprint.</h2>
              <p>Only reviewed public records appear here.</p>
            </div>
            <Link className="home-text-link" href="/challenges">
              View the directory <span aria-hidden="true">→</span>
            </Link>
          </header>

          {preview.length ? (
            <div className="home-live__list">
              {preview.map((challenge, index) => (
                <article className="home-live__row" key={challenge.id}>
                  <span className="home-live__index">{String(index + 1).padStart(2, "0")}</span>
                  <div className="home-live__main">
                    <p>
                      {labelFor(challenge.category)} · {challenge.organization.organizationName}
                    </p>
                    <h3>
                      <Link href={`/challenges/${challenge.slug}`}>{challenge.title}</Link>
                    </h3>
                    <p>{challenge.shortSummary}</p>
                  </div>
                  <dl className="home-live__details">
                    <div>
                      <dt>Register by</dt>
                      <dd>{formatDate(challenge.registrationCloseAt)}</dd>
                    </div>
                    <div>
                      <dt>Team size</dt>
                      <dd>{challenge.minTeamSize}–{challenge.maxTeamSize}</dd>
                    </div>
                  </dl>
                  <Link className="home-live__arrow" href={`/challenges/${challenge.slug}`} aria-label={`View ${challenge.title}`}>
                    →
                  </Link>
                </article>
              ))}
            </div>
          ) : (
            <div className="home-live__empty">
              <p>No public challenges are open yet.</p>
              <span>Approved company and college challenges will appear here.</span>
            </div>
          )}
        </div>
      </section>

      <section className="home-final-cta" aria-labelledby="home-final-cta-title">
        <div className="home-editorial-shell home-final-cta__grid">
          <p className="home-kicker home-kicker--light">The next sprint</p>
          <h2 id="home-final-cta-title">Bring a team—or bring the brief.</h2>
          <div className="home-final-cta__links">
            <Link href="/student/signup">Join as a student <span aria-hidden="true">→</span></Link>
            <Link href="/organization/signup">Post a challenge <span aria-hidden="true">→</span></Link>
          </div>
        </div>
      </section>
    </>
  );
}

function ProcessStep({
  number,
  title,
  body
}: {
  number: string;
  title: string;
  body: string;
}) {
  return (
    <article className="home-process-step">
      <span>{number}</span>
      <h3>{title}</h3>
      <p>{body}</p>
    </article>
  );
}

function BenefitRows({ items }: { items: readonly string[] }) {
  return (
    <ul className="home-benefits">
      {items.map((item, index) => (
        <li key={item}>
          <span>{String(index + 1).padStart(2, "0")}</span>
          {item}
        </li>
      ))}
    </ul>
  );
}
