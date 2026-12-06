import MemberDirectory from "@/app/components/MemberDirectory";
import JoinUsOverview from "./components/joinUsOverview";

export default function OpportunitiesPage() {
  return (
    <main className="min-h-screen bg-cover bg-blend-soft-light bg-[url('/backgrounds/faq.svg')]">
      <JoinUsOverview />
      <MemberDirectory />
    </main>
  );
}
