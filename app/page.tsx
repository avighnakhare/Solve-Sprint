import dynamic from "next/dynamic";
import { publicChallengeStatuses, getChallengeCards } from "@/lib/challenges";

const ThreeLandingPage = dynamic(() => import("@/components/three-landing-page"), {
  ssr: false,
  loading: () => (
    <div className="flex h-screen w-screen items-center justify-center bg-cream text-ink">
      <div className="text-center">
        <div className="h-8 w-8 animate-spin rounded-full border-4 border-orange border-t-transparent mx-auto"></div>
        <p className="mt-4 font-semibold text-sm">Loading 3D Experience...</p>
      </div>
    </div>
  )
});

export default async function HomePage() {
  const challenges = await getChallengeCards({
    where: { status: { in: publicChallengeStatuses } },
    orderBy: { createdAt: "desc" }
  });
  const preview = challenges.slice(0, 3);

  return <ThreeLandingPage preview={preview} />;
}

