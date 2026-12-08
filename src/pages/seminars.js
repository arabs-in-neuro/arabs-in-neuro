import { useContext } from "react";
import Head from "next/head";
import LanguageContext from "@/context/LanguageContext";

const latestTalk = {
  title: "Higher-Order Cognition in Brains and Machines: Insights from Human Electrophysiology, Criticality and AI",
  speaker: "Karim Jerbi",
  affiliation: "Université de Montréal",
  videoId: "m39dkyGCtuE",
};

export default function SeminarsPage() {
  const { currentContent } = useContext(LanguageContext);
  const copy = currentContent.seminars;

  return (
    <main className="bg-cover bg-blend-soft-light bg-[url('/backgrounds/opportunities.svg')]">
      <Head>
        <title>{copy.title}</title>
        <meta name="description" content={copy.intro} />
      </Head>
      <div className="mx-auto max-w-7xl space-y-12 px-5 py-10 md:px-10 md:py-20 lg:px-20">
        <div className="max-w-3xl space-y-4">
          <h1 className="text-4xl font-extrabold text-cBlack">{copy.title}</h1>
          <p className="text-lg font-bold text-cRed">{copy.format}</p>
          <p className="text-cBlack">{copy.intro}</p>
          <p className="text-cBlack">{copy.details}</p>
        </div>

        <section aria-labelledby="latest-talk" className="max-w-4xl space-y-4">
          <h2 id="latest-talk" className="text-2xl font-extrabold text-cBlack">{copy.latest}</h2>
          <div className="space-y-1" lang="en" dir="ltr">
            <h3 className="text-xl font-bold text-cBlack">{latestTalk.title}</h3>
            <p className="font-semibold text-cGreenDark">{latestTalk.speaker}</p>
            <p lang="fr" className="text-cN800">{latestTalk.affiliation}</p>
          </div>
          <time dateTime="2026-11" className="block text-sm font-semibold text-cN800">{copy.latestDate}</time>
          <iframe
            src={`https://www.youtube-nocookie.com/embed/${latestTalk.videoId}`}
            title={latestTalk.title}
            loading="lazy"
            allow="encrypted-media; picture-in-picture"
            allowFullScreen
            className="aspect-video w-full rounded-md bg-cN100"
          />
          <a href={`https://youtu.be/${latestTalk.videoId}`} target="_blank" rel="noopener noreferrer" className="inline-block font-semibold text-cGreenDark underline focus-visible:outline-cGreenDark">
            {copy.watch}
          </a>
        </section>

        <section aria-labelledby="seminar-partners" className="max-w-3xl space-y-3">
          <h2 id="seminar-partners" className="text-xl font-bold text-cBlack">{copy.partnersTitle}</h2>
          <a
            href="https://lets-connect.org/"
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block rounded-md bg-cWhite p-2 focus-visible:outline-cGreenDark"
          >
            <img
              src="/assets/seminars/connect.jpeg"
              width={760}
              height={283}
              alt={copy.partner}
              className="h-auto w-48 max-w-full"
            />
          </a>
          <p className="text-cBlack">{copy.partnerDescription}</p>
        </section>
      </div>
    </main>
  );
}
