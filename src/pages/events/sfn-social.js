import { useContext } from "react";
import Head from "next/head";
import Link from "next/link";
import { Carousel } from "react-responsive-carousel";
import "react-responsive-carousel/lib/styles/carousel.min.css";
import LanguageContext from "@/context/LanguageContext";

const officialListingUrl = "https://www.sfn.org/meetings/neuroscience-2026/sessions-and-events/neuroscience-networking-events";
const photos = [
  { year: 2024, width: 1536, height: 598 },
  { year: 2025, width: 1800, height: 701 },
  { year: 2026, width: 1800, height: 701 },
];

export default function SfnSocialPage() {
  const { currentContent, preferredLanguage } = useContext(LanguageContext);
  const title = currentContent.navbar.sfnSocial;
  const copy = currentContent.sfnSocial;
  const { intro, history, photoTitle, organize, invitation, join } = copy;
  const formatYear = new Intl.NumberFormat(preferredLanguage, { useGrouping: false });

  return (
    <main className="bg-cover bg-blend-soft-light bg-[url('/backgrounds/opportunities.svg')]">
      <Head>
        <title>{title}</title>
        <meta name="description" content={intro} />
      </Head>
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-20 lg:px-20">
        <div className="grid gap-8 md:grid-cols-3 md:gap-10">
          <div className="space-y-4 md:col-span-2">
            <h1 className="text-4xl font-extrabold text-cBlack">{title}</h1>
            <p className="text-lg font-bold text-cRed">{intro}</p>
            <section aria-labelledby="sfn-latest-title" className="flex flex-wrap items-center gap-x-5 gap-y-3 rounded-md border border-cN300 bg-cWhite p-5 shadow-sm">
              <img
                src="/assets/events/sfn-social/sfn.png"
                width={608}
                height={866}
                alt={copy.sfnLogo}
                className="h-auto w-16 shrink-0 sm:w-20"
              />
              <div className="min-w-0 flex-1 space-y-2">
                <h2 id="sfn-latest-title" className="text-xl font-extrabold text-cBlack">{copy.latestTitle}</h2>
                <p className="text-lg font-semibold text-cGreenDark">{copy.latestDateLocation}</p>
                <a href={officialListingUrl} className="inline-block font-semibold text-cGreenDark underline focus-visible:outline-cGreenDark">
                  {copy.officialListing}
                </a>
              </div>
            </section>
            <p className="text-cBlack">{history}</p>
          </div>
          <section className="self-start space-y-3 rounded-md bg-cRed p-5 text-cWhite shadow-md">
            <h2 className="text-xl font-extrabold">{organize}</h2>
            <p>{invitation}</p>
            <Link
              href="/join/#membership-form"
              className="inline-block rounded-md bg-cWhite px-4 py-2 font-semibold text-cBlack hover:bg-cN200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cWhite"
            >
              {join}
            </Link>
          </section>
        </div>

        <section className="mt-12 space-y-4">
          <h2 className="text-2xl font-extrabold text-cBlack">{photoTitle}</h2>
          <div dir="ltr">
            <Carousel
              ariaLabel={photoTitle}
              labels={{ leftArrow: copy.previousPhoto, rightArrow: copy.nextPhoto, item: photoTitle }}
              showIndicators={false}
              showStatus={false}
              showThumbs={false}
              useKeyboardArrows
            >
              {photos.map(({ year, width, height }) => (
                <figure key={year} className="overflow-hidden rounded-md bg-cWhite">
                  <img
                    src={`/assets/events/sfn-social/${year}.webp`}
                    width={width}
                    height={height}
                    alt={copy[`photo${year}`]}
                    className="aspect-[1800/701] w-full object-cover"
                  />
                  <figcaption className="flex min-h-16 items-center justify-center gap-4 p-3 font-semibold text-cBlack">
                    <span>{formatYear.format(year)}</span>
                  </figcaption>
                </figure>
              ))}
            </Carousel>
          </div>
        </section>
      </div>
    </main>
  );
}
