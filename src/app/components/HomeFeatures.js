import { useContext } from "react";
import LanguageContext from "@/context/LanguageContext";
import { ainMembershipFormLink } from "@/app/constants";

const conferenceUrl = "https://www.safonline.org/conferences/conference-4";
const actionClass = "inline-flex min-h-11 items-center rounded-md bg-cGreenDark px-4 py-2 font-semibold text-cWhite shadow-sm hover:bg-cGreen focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cGreenDark";

export default function HomeFeatures() {
  const { currentContent } = useContext(LanguageContext);
  const copy = currentContent.homeFeatures;

  return (
    <div className="mx-auto max-w-7xl space-y-10 px-5 py-10 md:px-10 lg:px-20">
      <section aria-labelledby="home-community" className="space-y-4">
        <h2 id="home-community" className="text-3xl font-extrabold text-cBlack">{copy.communityTitle}</h2>
        <div className="grid gap-4 md:grid-cols-2">
          <article className="space-y-3 rounded-md border-t-4 border-cGreen bg-cWhite p-5 shadow-sm">
            <h3 className="text-xl font-bold text-cBlack">{copy.joinTitle}</h3>
            <p className="text-cN900">{copy.joinText}</p>
            <a href={ainMembershipFormLink} target="_blank" rel="noopener noreferrer" className={actionClass}>
              {copy.joinAction}
            </a>
          </article>
          <article className="space-y-3 rounded-md border-t-4 border-cGreen bg-cWhite p-5 shadow-sm">
            <h3 className="text-xl font-bold text-cBlack">{copy.speakersTitle}</h3>
            <p className="text-cN900">{copy.speakersText}</p>
            <a href="/join/search/" target="_blank" rel="noopener noreferrer" className={actionClass}>
              {copy.speakersAction}
            </a>
          </article>
        </div>
      </section>

      <section aria-labelledby="home-partner-event" className="grid items-center gap-6 rounded-md bg-cWhite p-5 shadow-sm lg:grid-cols-2 lg:p-8">
        <div className="space-y-3">
          <p className="font-semibold text-cRed">{copy.partnerEvent}</p>
          <h2 id="home-partner-event" className="text-3xl font-extrabold text-cBlack">{copy.eventTitle}</h2>
          <p className="font-semibold text-cGreenDark">{copy.eventDate}</p>
          <p className="font-semibold text-cBlack">{copy.eventTheme}</p>
          <p className="text-cN900">{copy.eventDescription}</p>
          <a href={conferenceUrl} target="_blank" rel="noopener noreferrer" className={actionClass}>
            {copy.eventAction}
          </a>
        </div>
        <img
          src="/assets/home/saf-dementia-2027.webp"
          alt={copy.eventGraphic}
          loading="lazy"
          className="h-auto w-full rounded-md"
        />
      </section>
    </div>
  );
}
