import Image from "next/image";
import type { CSSProperties } from "react";

export type HomeImageSlot = {
  id: string;
  src: string | null;
  mobileSrc?: string | null;
  expectedPath: string;
  alt: string;
  aspectRatio: `${number} / ${number}`;
  focalPoint: string;
  description: string;
};

export const homeImages = {
  foundersGroup: {
    id: "IMG-01_FOUNDERS_GROUP",
    src: null,
    mobileSrc: null,
    expectedPath: "/images/home/founders-team.webp",
    alt: "SolveSprint founders Avighna Khare, Kavish Shah, and Siddhanth Gutgutia working together",
    aspectRatio: "4 / 5",
    focalPoint: "50% 40%",
    description: "Three SolveSprint founders working together in a real environment"
  },
  studentsBuilding: {
    id: "IMG-02_STUDENTS_BUILDING",
    src: "/images/home/students-building.webp",
    mobileSrc: null,
    expectedPath: "/images/home/students-building.webp",
    alt: "Students collaborating on a challenge solution",
    aspectRatio: "3 / 2",
    focalPoint: "50% 42%",
    description: "Students collaborating around a laptop, sketch, whiteboard, or prototype"
  },
  submissionReview: {
    id: "IMG-03_SUBMISSION_REVIEW",
    src: "/images/home/submission-review.webp",
    mobileSrc: null,
    expectedPath: "/images/home/submission-review.webp",
    alt: "Reviewers discussing and scoring a student submission",
    aspectRatio: "3 / 2",
    focalPoint: "58% 50%",
    description: "A person or small group reviewing, discussing, or scoring a submission"
  },
  studentProject: {
    id: "IMG-04_STUDENT_PROJECT",
    src: "/images/home/student-project.webp",
    mobileSrc: null,
    expectedPath: "/images/home/student-project.webp",
    alt: "A student presenting work created during a challenge",
    aspectRatio: "4 / 5",
    focalPoint: "56% 42%",
    description: "A student working on or presenting a real project, prototype, or portfolio"
  },
  organizationBrief: {
    id: "IMG-05_ORGANIZATION_BRIEF",
    src: "/images/home/organization-brief.webp",
    mobileSrc: null,
    expectedPath: "/images/home/organization-brief.webp",
    alt: "An organization team preparing a focused challenge brief",
    aspectRatio: "4 / 5",
    focalPoint: "52% 44%",
    description: "A real organization meeting, challenge briefing, or whiteboard session"
  },
  categoryBusiness: {
    id: "IMG-06_CATEGORY_BUSINESS",
    src: "/images/home/category-business.webp",
    mobileSrc: null,
    expectedPath: "/images/home/category-business.webp",
    alt: "Students developing a business and outreach concept",
    aspectRatio: "4 / 5",
    focalPoint: "64% 48%",
    description: "Business, marketing, and outreach work in progress"
  },
  categoryTechnology: {
    id: "IMG-07_CATEGORY_TECHNOLOGY",
    src: "/images/home/category-technology.webp",
    mobileSrc: null,
    expectedPath: "/images/home/category-technology.webp",
    alt: "A student product design and technology project",
    aspectRatio: "4 / 5",
    focalPoint: "31% 46%",
    description: "Product design, technology, or AI work in progress"
  },
  categoryImpact: {
    id: "IMG-08_CATEGORY_IMPACT",
    src: "/images/home/category-impact.webp",
    mobileSrc: null,
    expectedPath: "/images/home/category-impact.webp",
    alt: "Students working on a sustainability or community project",
    aspectRatio: "4 / 5",
    focalPoint: "50% 46%",
    description: "Sustainability or community-impact work in progress"
  },
  recognition: {
    id: "IMG-09_RECOGNITION",
    src: "/images/home/recognition-trophy.webp",
    mobileSrc: null,
    expectedPath: "/images/home/recognition-trophy.webp",
    alt: "A team raising a trophy together at sunrise",
    aspectRatio: "16 / 10",
    focalPoint: "50% 50%",
    description: "A team raising a trophy together in warm sunrise light"
  }
} satisfies Record<string, HomeImageSlot>;

export function HomeMedia({
  slot,
  sizes,
  className = ""
}: {
  slot: HomeImageSlot;
  sizes: string;
  className?: string;
}) {
  const style = {
    aspectRatio: slot.aspectRatio,
    "--media-focal-point": slot.focalPoint
  } as CSSProperties;

  if (!slot.src) {
    return (
      <div
        className={`home-media home-media--placeholder ${className}`}
        style={style}
        role="img"
        aria-label={`${slot.id}: ${slot.description}. Image pending at ${slot.expectedPath}`}
        data-image-slot={slot.id}
      >
        <div className="home-media__placeholder-copy">
          <strong>{slot.id}</strong>
          <span>{slot.expectedPath}</span>
          <p>{slot.description}</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`home-media ${className}`} style={style} data-image-slot={slot.id}>
      <picture>
        {slot.mobileSrc ? <source media="(max-width: 767px)" srcSet={slot.mobileSrc} /> : null}
        <Image
          src={slot.src}
          alt={slot.alt}
          fill
          sizes={sizes}
          className="home-media__image"
        />
      </picture>
    </div>
  );
}
