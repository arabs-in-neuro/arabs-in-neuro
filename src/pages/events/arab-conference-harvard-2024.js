import { useContext } from "react";
import Head from "next/head";
import LanguageContext from "@/context/LanguageContext";

const photos = ["symposium", "bazaar", "attendees"];

export default function ArabConferenceHarvardPage() {
  const { currentContent } = useContext(LanguageContext);
  const title = currentContent.navbar.arabConferenceHarvard;
  const copy = currentContent.arabConferenceHarvard;

  return (
    <main className="bg-cover bg-blend-soft-light bg-[url('/backgrounds/opportunities.svg')]">
      <Head>
        <title>{title}</title>
        <meta name="description" content={copy.intro} />
      </Head>
      <div className="mx-auto max-w-7xl space-y-10 px-5 py-10 md:px-10 md:py-20 lg:px-20">
        <div className="max-w-3xl space-y-4">
          <h1 className="text-4xl font-extrabold text-cBlack">{title}</h1>
          <p className="text-lg font-bold text-cRed">{copy.date}</p>
          <p className="text-cBlack">{copy.intro}</p>
          <p className="text-cBlack">{copy.aim}</p>
        </div>
        <div className="grid gap-4 md:grid-cols-2">
          <section className="space-y-2 rounded-md bg-cWhite p-5 shadow-sm">
            <h2 className="text-xl font-bold text-cBlack">{copy.symposiumTitle}</h2>
            <p className="text-cBlack">{copy.symposium}</p>
          </section>
          <section className="space-y-2 rounded-md bg-cWhite p-5 shadow-sm">
            <h2 className="text-xl font-bold text-cBlack">{copy.bazaarTitle}</h2>
            <p className="text-cBlack">{copy.bazaar}</p>
          </section>
        </div>
        <section aria-labelledby="ach-photos" className="space-y-4">
          <h2 id="ach-photos" className="text-2xl font-extrabold text-cBlack">{copy.photosTitle}</h2>
          <div className="grid gap-4 md:grid-cols-2">
            {photos.map((photo, index) => (
              <figure key={photo} className={index === 0 ? "md:col-span-2" : undefined}>
                <img
                  src={`/assets/events/arab-conference-harvard-2024/${photo}.webp`}
                  alt=""
                  loading="lazy"
                  className="mx-auto h-auto max-h-[32rem] w-full rounded-md object-contain"
                />
                <figcaption className="mt-2 text-center text-sm text-cN900">{copy.photos[index]}</figcaption>
              </figure>
            ))}
          </div>
        </section>
      </div>
    </main>
  );
}
