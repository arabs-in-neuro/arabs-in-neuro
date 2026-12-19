import { useContext, useEffect, useId, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/router";
import LanguageContext from "../../context/LanguageContext";
import LanguageSwitcher from "./LanguageSwitcher";

const desktopItem = "rounded px-3 py-2 shadow hover:bg-cN200 hover:text-cRed focus-visible:outline-cGreenDark lg:px-4";
const mobileItem = "block w-full rounded px-4 py-2 text-start hover:underline focus-visible:outline-cGreenDark";

function activeStyle(active) {
  return active ? "bg-cRed text-cWhite" : "text-cBlack";
}

function NavigationDropdown({ label, links, pathname, mobile = false, onNavigate }) {
  const [hovered, setHovered] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const group = useRef(null);
  const trigger = useRef(null);
  const menuId = useId();
  const isOpen = hovered || expanded;

  function close() {
    setHovered(false);
    setExpanded(false);
  }

  useEffect(() => {
    if (!isOpen) return;
    function dismissOutside(event) {
      if (!group.current.contains(event.target)) close();
    }
    document.addEventListener("pointerdown", dismissOutside);
    return () => document.removeEventListener("pointerdown", dismissOutside);
  }, [isOpen]);

  useEffect(close, [pathname]);

  return (
    <div
      ref={group}
      className="relative"
      onPointerEnter={(event) => { if (!mobile && event.pointerType === "mouse") setHovered(true); }}
      onPointerLeave={(event) => {
        if (event.pointerType === "mouse" && !group.current.contains(document.activeElement)) setHovered(false);
      }}
      onBlur={(event) => { if (!group.current.contains(event.relatedTarget)) close(); }}
      onKeyDown={(event) => {
        if (event.key !== "Escape" || !isOpen) return;
        event.stopPropagation();
        close();
        trigger.current.focus();
      }}
    >
      <button
        ref={trigger}
        type="button"
        aria-expanded={isOpen}
        aria-controls={menuId}
        className={`${mobile ? mobileItem : desktopItem} ${activeStyle(links.some((link) => link.active))} inline-flex items-center gap-2`}
        onClick={() => {
          if (expanded) close();
          else setExpanded(true);
        }}
      >
        {label}
        <span aria-hidden="true" className={`h-2 w-2 border-b-2 border-r-2 ${isOpen ? "rotate-[225deg]" : "rotate-45"}`} />
      </button>
      <div id={menuId} hidden={!isOpen} className={mobile ? "px-3 pb-2 pt-1" : "absolute start-0 top-full z-10 w-72 pt-1"}>
        <ul className="rounded-md border border-cN200 bg-cWhite p-1 shadow-lg">
          {links.map(({ href, label: linkLabel, active }) => (
            <li key={href}>
              <Link
                href={href}
                aria-current={pathname === href ? "page" : undefined}
                className={`${mobileItem} ${activeStyle(active)} ${active ? "hover:bg-cRedDark" : "hover:bg-cN100"}`}
                onClick={() => {
                  close();
                  onNavigate?.();
                }}
              >
                {linkLabel}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default function Navbar({ setPreferredLanguage }) {
  const { preferredLanguage, currentContent } = useContext(LanguageContext);
  const labels = currentContent.navbar;
  const [isOpen, setIsOpen] = useState(false);
  const mobileTrigger = useRef(null);
  const { pathname, asPath } = useRouter();

  useEffect(() => { setIsOpen(false); }, [asPath]);

  const isnActive = pathname === "/school/isn" || pathname.startsWith("/school/isn/");
  const schoolLinks = [
    { href: "/school/isn", label: labels.isnSchool, active: isnActive },
    { href: "/school", label: labels.courses, active: !isnActive && (pathname === "/school" || pathname.startsWith("/school/")) },
  ];
  const links = [
    { href: "/about", label: labels.about },
    { label: labels.schools, items: schoolLinks },
    { label: labels.events, items: [
      { href: "/events/biomedical-hackathon", label: labels.biomedicalHackathon, active: pathname === "/events/biomedical-hackathon" },
      { href: "/events/sfn-social", label: labels.sfnSocial, active: pathname === "/events/sfn-social" },
      { href: "/events/arab-conference-harvard-2024", label: labels.arabConferenceHarvard, active: pathname === "/events/arab-conference-harvard-2024" },
    ] },
    { href: "/seminars", label: labels.seminars },
    { href: "/members", label: labels.opportunities },
    { href: "/donate", label: labels.donate },
  ];

  function renderLinks(mobile) {
    return links.map(({ href, label, items }) => {
      if (items) {
        return <NavigationDropdown key={label} label={label} links={items} pathname={pathname} mobile={mobile} onNavigate={mobile ? () => setIsOpen(false) : undefined} />;
      }
      const active = pathname === href || (href === "/members" && (pathname === "/join" || pathname.startsWith("/join/")));
      return (
        <Link
          key={href}
          href={href}
          aria-current={pathname === href ? "page" : undefined}
          className={`${mobile ? mobileItem : desktopItem} ${activeStyle(active)}`}
          onClick={mobile ? () => setIsOpen(false) : undefined}
        >
          {label}
        </Link>
      );
    });
  }

  return (
    <nav className="fixed top-0 left-0 z-50 w-full bg-cWhite p-5 text-black shadow-md">
      <div className="flex items-center justify-between">
        <Link href="/" onClick={() => setIsOpen(false)}>
          <img src="/logo/banner.png" alt={labels.home} className="h-12 w-auto max-w-[40vw] object-contain lg:max-w-none" />
        </Link>
        <div className="flex items-center">
          <div className="hidden items-center gap-2 lg:flex lg:gap-4">
            {renderLinks(false)}
          </div>
          <Link href="/contact" onClick={() => setIsOpen(false)} className="mx-1 rounded-full bg-cRed px-2 py-2 shadow-sm hover:bg-cRedLight">
            <img src="/icons/phone.svg" alt={labels.contact} />
          </Link>
          <LanguageSwitcher setPreferredLanguage={setPreferredLanguage} preferredLanguage={preferredLanguage} />
          <button
            ref={mobileTrigger}
            type="button"
            aria-label={labels.navigation}
            aria-expanded={isOpen}
            aria-controls="mobile-navigation"
            className="ms-2 p-1 lg:hidden"
            onClick={() => setIsOpen(!isOpen)}
          >
            <span aria-hidden="true">☰</span>
          </button>
        </div>
      </div>
      <div
        id="mobile-navigation"
        hidden={!isOpen}
        className="mt-2 max-h-[calc(100dvh_-_6rem)] w-full overflow-y-auto rounded bg-cN200 lg:hidden"
        onKeyDown={(event) => {
          if (event.key === "Escape") {
            setIsOpen(false);
            mobileTrigger.current.focus();
          }
        }}
      >
        {isOpen && renderLinks(true)}
      </div>
    </nav>
  );
}
