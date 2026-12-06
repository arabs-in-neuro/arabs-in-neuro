import { useContext, useId, useState } from "react";
import LanguageContext from "@/context/LanguageContext";

// The equirectangular artwork spans 90° N to 60° S over 450 pixels.
const southernLimit = -60;

export default function MemberMap({ map }) {
  const { currentContent, preferredLanguage } = useContext(LanguageContext);
  const labels = currentContent.memberDirectory;
  const [selected, setSelected] = useState(null);
  const titleId = useId();
  const format = new Intl.NumberFormat(preferredLanguage);
  const pinLabel = (pin) => `${pin.name} (${format.format(pin.count)})`;

  return (
    <figure aria-labelledby={titleId} className="overflow-hidden rounded-2xl border border-cN300 bg-cWhite shadow-sm">
      <figcaption className="px-5 py-5 sm:px-8">
        <h2 id={titleId} className="text-2xl font-extrabold text-cGreenDark sm:text-3xl">
          {labels.membersStrong.replace("{total}", format.format(map.total))}
        </h2>
        <p className="mt-1 text-sm text-cN800">{labels.mapDescription}</p>
      </figcaption>
      <div className="relative aspect-[12/5] bg-cN100">
        <img src="/assets/members/world-map-cropped.webp" alt="" width="1080" height="450" className="h-full w-full" />
        {map.pins.map((pin, index) => pin.lat >= southernLimit && (
          <button
            key={`${pin.name}-${pin.lat}-${pin.lon}`}
            type="button"
            aria-label={pinLabel(pin)}
            aria-pressed={selected === index}
            title={pinLabel(pin)}
            onClick={() => setSelected(selected === index ? null : index)}
            className={`absolute h-3 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-white shadow focus-visible:z-20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-cBlack sm:h-4 sm:w-4 ${selected === index ? "z-10 bg-cGreenDark" : "bg-cRed"}`}
            style={{
              left: `clamp(2%, ${(pin.lon + 180) / 3.6}%, 98%)`,
              top: `clamp(2%, ${(90 - pin.lat) * 100 / (90 - southernLimit)}%, 98%)`,
            }}
          />
        ))}
      </div>
      {selected !== null && map.pins[selected] && (
        <p role="status" className="border-t border-cN300 px-5 py-3 text-sm font-semibold text-cGreenDark sm:px-8">
          {pinLabel(map.pins[selected])}
        </p>
      )}
      <p className="px-5 py-2 text-xs text-cN800 sm:px-8">Natural Earth · GeoNames (CC BY 4.0) · mledoze/countries (ODbL)</p>
    </figure>
  );
}
