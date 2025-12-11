import { WelcomeBanner } from "@/components/dashboard/welcome-banner";
import { StatsCards } from "@/components/dashboard/stats-cards";
import { MyLearning } from "@/components/dashboard/my-learning";
import { Leaderboard } from "@/components/dashboard/leaderboard";
import { AiSuggester } from "@/components/dashboard/ai-suggester";

export default function DashboardPage() {
  return (
    <div className="grid gap-8 pb-8">
      <WelcomeBanner />
      <StatsCards />
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="lg:col-span-2 grid gap-8">
            <MyLearning />
            <Leaderboard />
        </div>
        <div className="lg:col-span-1">
            <AiSuggester />
        </div>
      </div>
    </div>
  );
}
