import HomeFeatures from "@/app/components/HomeFeatures";
import HomeOverview from "./components/homeOverview";
import Intro from "./components/intro";
import JoinUs from "./components/joinUs";
import WhyJoin from "./components/whyJoin";
import WhatsAcheived from "./components/whatsAcheived";

function HomePage() {
  return (
    <div>
      <div className="bg-cover h-full bg-[url('/backgrounds/home_overview.svg')] ">
        <HomeOverview />
      </div>
      <div className="bg-contain bg-blend-soft-light bg-[url('/backgrounds/gr_red_green.svg')] ">
        <HomeFeatures />
        <Intro />
        <JoinUs />
        <WhyJoin />
        <WhatsAcheived />
      </div>
    </div>
  );
}

export default HomePage;
