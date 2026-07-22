import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";

export const metadata: Metadata = {
  title: "About SolveSprint",
  description:
    "SolveSprint was started by three North Carolina students who wanted a better way to move from an idea to a real, finished project. Learn how it works and who built it."
};

const processSteps = [
  {
    number: "01",
    title: "A host brings a real problem.",
    description:
      "A company, nonprofit, or school turns a real organizational need into a focused challenge brief with clear requirements, deadlines, and evaluation criteria."
  },
  {
    number: "02",
    title: "Students choose a challenge.",
    description:
      "Students explore reviewed public briefs, decide what fits their interests, and register before the challenge deadline."
  },
  {
    number: "03",
    title: "A team takes shape.",
    description:
      "Students create a team, invite classmates, confirm their members, and organize the work inside one challenge workspace."
  },
  {
    number: "04",
    title: "The team builds and submits.",
    description:
      "Teams research the problem, develop a solution, and submit the required links, files, explanation, or demonstration before the deadline."
  },
  {
    number: "05",
    title: "The work is reviewed and recognized.",
    description:
      "Eligible submissions are evaluated against the published rubric. Hosts or assigned judges provide results, feedback, and real awards or recognition where offered."
  }
] as const;

const studentFeatures = [
  "Browse reviewed challenges",
  "Create or join a team",
  "Accept invitations securely",
  "Follow registration and submission deadlines",
  "Submit links, files, presentations, or demonstrations",
  "View results and permitted feedback",
  "Build a record of completed work and earned recognition"
] as const;

const orgFeatures = [
  "Create a structured challenge brief",
  "Define eligibility and team requirements",
  "Set registration and submission dates",
  "Add resources and deliverables",
  "Create evaluation criteria",
  "Monitor registered teams and submissions",
  "Coordinate permitted judging",
  "Publish approved awards and results"
] as const;

const founders = [
  {
    name: "Avighna Khare",
    school: "Incoming NCSSM student \u2022 Previously attended William Amos Hough High School",
    bio: "Avighna helped start SolveSprint after seeing how difficult it can be for students to find projects connected to real people and real problems. He wanted students to leave a challenge with something finished, useful, and worth showing.",
    portrait: "/images/about/avighna-khare.webp",
    alt: "Portrait of SolveSprint cofounder Avighna Khare"
  },
  {
    name: "Kavish Shah",
    school: "Incoming NCSSM student \u2022 Olympic High School",
    bio: "Kavish is part of the founding team building the experience around how students discover challenges, work with teammates, and move from an early idea to a complete submission.",
    portrait: "/images/about/kavish-shah.webp",
    alt: "Portrait of SolveSprint cofounder Kavish Shah"
  },
  {
    name: "Siddhant Gutgutia",
    school: "Incoming NCSSM student \u2022 Mallard Creek High School",
    bio: "Siddhant is part of the founding team shaping SolveSprint into a clear, organized process where student teams can take on serious work and receive recognition based on what they build.",
    portrait: "/images/about/siddhant-gutgutia.webp",
    alt: "Portrait of SolveSprint cofounder Siddhant Gutgutia"
  }
] as const;

const visionPoints = [
  "Better briefs",
  "Fairer evaluation",
  "Stronger student portfolios",
  "Useful ideas for organizations"
] as const;

export default function AboutPage() {
  return (
    <>
      {/* Section 1: Editorial hero */}
      <section className="about-hero" aria-labelledby="about-hero-title">
        <div className="about-shell about-hero__grid">
          <div className="about-hero__copy">
            <p className="about-kicker">About SolveSprint</p>
            <h1 id="about-hero-title">We wanted student work to feel&nbsp;real.</h1>
            <p className="about-hero__body">
              Students are constantly told to build experience, but finding a real problem,
              a committed team, and someone willing to take the work seriously is much
              harder. SolveSprint started because we wanted that process to be clearer.
            </p>
            <p className="about-hero__body">
              Organizations bring focused challenges. Student teams choose a brief, build
              a solution, submit their work, and earn feedback and recognition for what
              they actually create.
            </p>
            <div className="about-hero__actions">
              <Link href="/challenges" className="about-btn about-btn--primary">
                Explore challenges
              </Link>
              <Link href="#how-it-works" className="about-btn about-btn--secondary">
                See how it works
              </Link>
            </div>
          </div>
          <div className="about-hero__media">
            <div
              className="about-placeholder"
              role="img"
              aria-label="Founders working photo. Real photograph of Avighna, Kavish, and Siddhant working together. Recommended dimensions: 800 by 600 pixels."
            >
              <div className="about-placeholder__inner">
                <strong>Founder working photo</strong>
                <span>/images/about/solvesprint-founders-working.webp</span>
                <p>Recommended: 800 × 600 px (4:3)</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 2: Why SolveSprint exists */}
      <section className="about-why" aria-labelledby="about-why-title">
        <div className="about-shell about-why__grid">
          <div className="about-why__label">
            <p className="about-kicker">Why we started</p>
          </div>
          <div className="about-why__content">
            <h2 id="about-why-title">A project should lead somewhere.</h2>
            <p>
              A lot of student projects end when the class, competition, or club meeting
              ends. Even when the work is good, students do not always have a real
              audience, useful feedback, or a finished result they can carry forward.
            </p>
            <p>
              At the same time, companies, nonprofits, and schools have problems that
              students would be excited to explore. The hard part is turning those problems
              into briefs that are focused enough to build around and fair enough to
              evaluate.
            </p>
            <p>
              SolveSprint brings those two sides together. The goal is simple: give
              students serious work they can show and give organizations a structured way
              to hear ideas from young people.
            </p>
          </div>
        </div>
      </section>

      {/* Section 3: How SolveSprint works */}
      <section className="about-process" id="how-it-works" aria-labelledby="about-process-title">
        <div className="about-shell">
          <header className="about-process__header">
            <p className="about-kicker">From brief to recognition</p>
            <h2 id="about-process-title">One challenge. Five clear stages.</h2>
            <p className="about-process__intro">
              Every SolveSprint challenge follows the same basic path, so teams know what
              is expected and hosts know what happens next.
            </p>
          </header>
          <ol className="about-steps">
            {processSteps.map((step) => (
              <li key={step.number} className="about-step">
                <span className="about-step__number">{step.number}</span>
                <div className="about-step__content">
                  <h3>{step.title}</h3>
                  <p>{step.description}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Section 4: Two sides of the platform */}
      <section className="about-sides" aria-labelledby="about-sides-title">
        <div className="about-shell">
          <header className="about-sides__header">
            <p className="about-kicker">Built for both sides</p>
            <h2 id="about-sides-title">Students build. Organizations open the&nbsp;door.</h2>
          </header>
          <div className="about-sides__grid">
            <article className="about-side">
              <p className="about-kicker about-kicker--accent">For student teams</p>
              <h3>Turn an opportunity into finished work.</h3>
              <p>
                Students can find a challenge, build a team, keep track of deadlines, and
                submit their solution in one place. When the sprint ends, the work does not
                have to disappear. Completed projects and real recognition can become part
                of a student&apos;s growing portfolio.
              </p>
              <ul className="about-feature-list">
                {studentFeatures.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <div className="about-side__media">
                <div className="about-placeholder about-placeholder--small relative overflow-hidden rounded-md">
                  <Image
                    src="/images/about/student-team-building.png"
                    alt="Students collaborating together on a challenge solution"
                    width={640}
                    height={400}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </article>
            <div className="about-sides__divider" aria-hidden="true" />
            <article className="about-side">
              <p className="about-kicker about-kicker--accent">For host organizations</p>
              <h3>Bring a focused problem to student teams.</h3>
              <p>
                Organizations can structure a challenge, define what teams should submit,
                and explain how the work will be evaluated. After platform review, hosts
                can follow participation, organize submissions, support judging, and
                recognize standout work.
              </p>
              <ul className="about-feature-list">
                {orgFeatures.map((feature) => (
                  <li key={feature}>{feature}</li>
                ))}
              </ul>
              <div className="about-side__media">
                <div className="about-placeholder about-placeholder--small relative overflow-hidden rounded-md">
                  <Image
                    src="/images/about/organization-reviewing-work.png"
                    alt="Organization representative reviewing student work"
                    width={640}
                    height={400}
                    className="h-full w-full object-cover"
                  />
                </div>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* Section 5: Founding team */}
      <section className="about-team" aria-labelledby="about-team-title">
        <div className="about-shell">
          <header className="about-team__header">
            <p className="about-kicker">The founding team</p>
            <h2 id="about-team-title">Built by students, for the work students want to&nbsp;do.</h2>
            <p className="about-team__intro">
              SolveSprint was started by three North Carolina students who wanted a better
              way to move from an idea to a real, finished project.
            </p>
          </header>
          <div className="about-founders">
            {founders.map((founder) => (
              <article key={founder.name} className="about-founder">
                <div
                  className="about-placeholder about-placeholder--portrait"
                  role="img"
                  aria-label={founder.alt}
                >
                  <div className="about-placeholder__inner">
                    <strong>{founder.name}</strong>
                    <span>{founder.portrait}</span>
                  </div>
                </div>
                <h3>{founder.name}</h3>
                <p className="about-founder__school">{founder.school}</p>
                <p className="about-founder__bio">{founder.bio}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* Section 6: What comes next */}
      <section className="about-vision" aria-labelledby="about-vision-title">
        <div className="about-shell">
          <header className="about-vision__header">
            <p className="about-kicker about-kicker--light">What comes next</p>
            <h2 id="about-vision-title">
              Make serious student work easier to start and harder to&nbsp;overlook.
            </h2>
          </header>
          <div className="about-vision__body">
            <p>
              SolveSprint is still being built. The next step is proving the process with
              focused challenges, committed student teams, and organizations willing to
              give young people a real problem to think about. We would rather build that
              carefully than pretend the platform is already bigger than it is.
            </p>
            <p>
              The long-term goal is to create a trusted league where completed work,
              thoughtful evaluation, and consistent participation give students a stronger
              record of what they can actually do.
            </p>
          </div>
          <ul className="about-vision__points">
            {visionPoints.map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
        </div>
      </section>

      {/* Section 7: Final CTA */}
      <section className="about-cta" aria-labelledby="about-cta-title">
        <div className="about-shell about-cta__inner">
          <p className="about-kicker">Take part</p>
          <h2 id="about-cta-title">Bring a brief or build a response.</h2>
          <p className="about-cta__body">
            If you are a student, explore the challenges that are open now. If you
            represent an organization, bring us a problem students can genuinely work on.
          </p>
          <div className="about-cta__actions">
            <Link href="/challenges" className="about-btn about-btn--primary">
              Explore challenges
            </Link>
            <Link href="/organization/signup" className="about-btn about-btn--secondary">
              Host a challenge
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
