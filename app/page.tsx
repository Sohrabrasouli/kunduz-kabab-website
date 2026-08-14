"use client";

import {
  ArrowRight,
  ForkKnife,
  InstagramLogo,
  List,
  MagnifyingGlass,
  MapPin,
  Phone,
  UsersThree,
  X,
} from "@phosphor-icons/react";
import Image from "next/image";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { OrderExperience } from "./components/order-experience";
import { menuSections } from "./menu-data";
import {
  dishMatchesQuery,
  orderMenuItems,
  type OrderDish,
} from "./order-data";
import { sitePath } from "./site-path";

const MAP_URL =
  "https://www.google.com/maps/dir/?api=1&destination=3399+Clayton+Rd%2C+Concord%2C+CA+94519";
const PHONE_LINK = "tel:+19254710033";
const OWNER_REVIEW_BUILD = process.env.NEXT_PUBLIC_OWNER_REVIEW_MODE === "true";

const HERO_SCENE_SECONDS = 3;
const HERO_SCENE_CROSSFADE_OFFSET = 0.48;

const heroScenes = [
  {
    title: "The Kunduz table",
    description: "Kabobs, rice, soup, Manto and shared plates—served together.",
  },
  {
    title: "Kunduz Combo Plate",
    description: "Rice and assorted kabobs, built for a table of four to seven.",
  },
  {
    title: "Muling Pallau",
    description: "Basmati rice with carrots, raisins and a generous whole shank.",
  },
  {
    title: "Bolani",
    description: "Crisp stuffed Afghan flatbread, served with yogurt and chutney.",
  },
  {
    title: "Tikka Kabob",
    description: "Lamb shish charbroiled over the grill with Kunduz seasoning.",
  },
  {
    title: "Manto",
    description: "Beef dumplings finished with yogurt and chana dahl sauce.",
  },
] as const;

const popularDishNames = [
  "Bolani",
  "Manto",
  "Chopan Kabob",
  "Chicken Kabob",
  "Chapli Kabob",
  "Qabili Pallau",
  "Muling Pallau",
  "Sheer Yakh",
];

const shortCategoryLabels: Record<string, string> = {
  appetizers: "To begin",
  "vegetables-soups-salads": "Soups & vegetables",
  kabobs: "From the grill",
  rice: "Rice",
  "burgers-wraps": "Burgers & wraps",
  dessert: "Dessert",
  drinks: "Drinks",
};

const categoryGuidance: Record<string, { title: string; description: string }> = {
  popular: {
    title: "A good place to begin",
    description: "Bolani to share, Qabili Pallau for the classic rice plate, or a charcoal-grilled kabob.",
  },
  appetizers: {
    title: "To begin",
    description: "Bolani is the crisp, shareable start. Manto is softer, richer and finished with sauce.",
  },
  "vegetables-soups-salads": {
    title: "Soups & vegetables",
    description: "Warm soups, salads and vegetable plates for the table or a lighter meal.",
  },
  kabobs: {
    title: "From the grill",
    description: "Choose the cut you enjoy; grill plates are served with salad, plain rice and tea.",
  },
  rice: {
    title: "Rice",
    description: "Complete rice plates, from classic Qabili Pallau to shank-centered Muling Pallau.",
  },
  "burgers-wraps": {
    title: "Burgers & wraps",
    description: "Straightforward handheld choices, from a beef burger to a kabob-filled Turkish Wrap.",
  },
  dessert: {
    title: "Dessert",
    description: "Finish with Firni, Afghan ice cream, Baklava or a house cookie with tea.",
  },
  drinks: {
    title: "Drinks",
    description: "Tea, yogurt drink and fresh juices to sit beside the meal or finish it.",
  },
};

const popularItems = popularDishNames
  .map((name) => orderMenuItems.find((item) => item.name === name))
  .filter((item): item is OrderDish => Boolean(item));

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const menuResultsRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState("popular");
  const [query, setQuery] = useState("");
  const [activeHeroScene, setActiveHeroScene] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<OrderDish | null>(null);
  const [openCartRequest, setOpenCartRequest] = useState(0);
  const [ownerReviewMode, setOwnerReviewMode] = useState(OWNER_REVIEW_BUILD);

  const closeDish = useCallback(() => setSelectedDish(null), []);
  const openOrder = () => {
    setMobileMenuOpen(false);
    setOpenCartRequest((current) => current + 1);
  };

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    video.muted = true;
    video.defaultMuted = true;

    const keepFilmMoving = () => {
      if (document.hidden) return;
      void video.play().catch(() => {
        // Muted inline playback retries on the next media or page lifecycle event.
      });
    };

    const resumeWhenVisible = () => {
      if (document.visibilityState === "visible") keepFilmMoving();
    };

    keepFilmMoving();
    video.addEventListener("canplay", keepFilmMoving);
    video.addEventListener("pause", keepFilmMoving);
    document.addEventListener("visibilitychange", resumeWhenVisible);
    window.addEventListener("pageshow", keepFilmMoving);
    window.addEventListener("pointerdown", keepFilmMoving, { passive: true });
    window.addEventListener("touchstart", keepFilmMoving, { passive: true });

    return () => {
      video.removeEventListener("canplay", keepFilmMoving);
      video.removeEventListener("pause", keepFilmMoving);
      document.removeEventListener("visibilitychange", resumeWhenVisible);
      window.removeEventListener("pageshow", keepFilmMoving);
      window.removeEventListener("pointerdown", keepFilmMoving);
      window.removeEventListener("touchstart", keepFilmMoving);
    };
  }, []);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const revealReview = window.setTimeout(
      () => setOwnerReviewMode(OWNER_REVIEW_BUILD || params.get("owner-review") === "1"),
      0,
    );
    return () => window.clearTimeout(revealReview);
  }, []);

  const categoryItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();

    if (normalizedQuery) {
      return orderMenuItems.filter((item) => dishMatchesQuery(item, normalizedQuery));
    }

    if (activeCategory === "popular") return popularItems;
    return orderMenuItems.filter((item) => item.sectionId === activeCategory);
  }, [activeCategory, query]);

  const activeGuidance = query
    ? {
        title: `Results for “${query.trim()}”`,
        description: "Matching dishes from every part of the Kunduz menu.",
      }
    : categoryGuidance[activeCategory];

  const selectCategory = (category: string) => {
    setActiveCategory(category);
    setQuery("");
    window.requestAnimationFrame(() => {
      menuResultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const syncHeroScene = (currentTime: number) => {
    const nextScene = Math.floor(
      ((currentTime + HERO_SCENE_CROSSFADE_OFFSET) % (heroScenes.length * HERO_SCENE_SECONDS)) /
        HERO_SCENE_SECONDS,
    );
    setActiveHeroScene((current) => (current === nextScene ? current : nextScene));
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify({
            "@context": "https://schema.org",
            "@type": "Restaurant",
            name: "Kunduz Kabab",
            servesCuisine: "Afghan",
            telephone: "+19254710033",
            address: {
              "@type": "PostalAddress",
              streetAddress: "3399 Clayton Rd",
              addressLocality: "Concord",
              addressRegion: "CA",
              postalCode: "94519",
              addressCountry: "US",
            },
            hasMenu: "#menu",
          }),
        }}
      />

      <a className="skip-link" href="#main-content">Skip to content</a>

      <main id="main-content">
        <section className="cinema-hero" id="top" aria-label="Kunduz Kabab">
          <video
            ref={videoRef}
            className="hero-film"
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            disablePictureInPicture
            disableRemotePlayback
            aria-hidden="true"
            poster={sitePath("/images/gallery/hero-table-film-desktop.jpg")}
            onLoadedMetadata={() => {
              setActiveHeroScene(0);
              void videoRef.current?.play().catch(() => {});
            }}
            onTimeUpdate={(event) => syncHeroScene(event.currentTarget.currentTime)}
            onSeeked={(event) => syncHeroScene(event.currentTarget.currentTime)}
          >
            <source media="(max-width: 820px)" src={sitePath("/videos/kunduz-table-film-mobile.mp4?v=20260814-smooth")} type="video/mp4" />
            <source src={sitePath("/videos/kunduz-table-film-desktop.mp4?v=20260814-smooth")} type="video/mp4" />
          </video>
          <div className="hero-film-shade" aria-hidden="true" />

          <header className="glass-nav">
            <a className="nav-brand" href="#top" aria-label="Kunduz Kabab home">
              <Image src={sitePath("/favicon.png")} alt="" width={42} height={42} unoptimized />
              <span>Kunduz Kabab</span>
            </a>
            <nav className="nav-links" aria-label="Main navigation">
              <a href="#menu">Menu</a>
              <a href="#groups">Groups</a>
              <a href="#visit">Visit</a>
              <a href={PHONE_LINK}>(925) 471-0033</a>
            </nav>
            <button className="nav-order" type="button" onClick={openOrder}>
              Order online <ArrowRight size={17} />
            </button>
            <button
              className="mobile-menu-button"
              type="button"
              aria-label={mobileMenuOpen ? "Close menu" : "Open menu"}
              aria-expanded={mobileMenuOpen}
              onClick={() => setMobileMenuOpen((open) => !open)}
            >
              {mobileMenuOpen ? <X size={23} /> : <List size={24} />}
            </button>
          </header>

          <nav className={`mobile-menu ${mobileMenuOpen ? "mobile-menu-open" : ""}`} aria-label="Mobile navigation">
            <a href="#menu" onClick={() => setMobileMenuOpen(false)}>Menu</a>
            <a href="#groups" onClick={() => setMobileMenuOpen(false)}>Groups</a>
            <a href="#visit" onClick={() => setMobileMenuOpen(false)}>Visit</a>
            <a href={PHONE_LINK} onClick={() => setMobileMenuOpen(false)}>Call (925) 471-0033</a>
            <button type="button" onClick={openOrder}>Order online</button>
          </nav>

          <div className="hero-content">
            <p className="hero-kicker">Kunduz Kabab</p>
            <h1>Afghan restaurant in Concord.</h1>
            <div className="hero-scene-caption" id="hero-film-caption">
              <div className="hero-scene-caption-inner" key={heroScenes[activeHeroScene].title}>
                <strong>{heroScenes[activeHeroScene].title}</strong>
                <span>{heroScenes[activeHeroScene].description}</span>
              </div>
            </div>
            <div className="hero-buttons">
              <a className="primary-button" href="#menu">View menu <ArrowRight size={19} /></a>
              <button className="secondary-button" type="button" onClick={openOrder}>
                Order online
              </button>
            </div>
          </div>

          <div className="hero-quick-links" aria-label="Restaurant quick actions">
            <a href={MAP_URL} target="_blank" rel="noreferrer"><MapPin size={23} /> <span>Directions</span></a>
            <a href={PHONE_LINK}><Phone size={22} /> <span>Call</span></a>
            <a href="#groups"><UsersThree size={23} /> <span>Group meals</span></a>
          </div>
        </section>

        <section className="compact-menu" id="menu" aria-labelledby="menu-title">
          <header className="menu-intro">
            <div>
              <p className="section-label">Direct pickup menu</p>
              <h2 id="menu-title">Menu</h2>
            </div>
            <div className="menu-intro-copy">
              <strong>See the plate. Read what it is. Order without guessing.</strong>
              <p>Pickup at 3399 Clayton Rd. Payment is collected at the restaurant.</p>
            </div>
          </header>

          {ownerReviewMode ? (
            <aside className="owner-review-banner" aria-label="Owner review notes">
              <div>
                <span>Owner review copy</span>
                <strong>Twenty-three exact dish photographs are placed. Thirty-four dishes still need their own confirmed plate photo.</strong>
              </div>
              <div className="owner-review-copy">
                <p>The current cards never relabel another plate. Ten unresolved menu facts remain protected from one-tap ordering until Amon confirms them.</p>
                <a href={sitePath("/downloads/Kunduz-Kabab-owner-review-menu.pdf")} target="_blank" rel="noreferrer">
                  Download the 57-dish printed-menu proof <ArrowRight size={15} />
                </a>
              </div>
            </aside>
          ) : null}

          <div className="menu-shell">
            <div className="menu-browser">
              <div className="menu-toolbar">
                <div className="menu-tabs" aria-label="Menu categories">
                  <button type="button" className={activeCategory === "popular" && !query ? "active" : undefined} aria-pressed={activeCategory === "popular" && !query} onClick={() => selectCategory("popular")}>Start here</button>
                  {menuSections.map((section) => (
                    <button
                      type="button"
                      key={section.id}
                      className={activeCategory === section.id && !query ? "active" : undefined}
                      aria-pressed={activeCategory === section.id && !query}
                      onClick={() => selectCategory(section.id)}
                    >
                      {shortCategoryLabels[section.id]}
                    </button>
                  ))}
                </div>

                <label className="menu-search">
                  <MagnifyingGlass size={20} />
                  <span className="visually-hidden">Search the menu</span>
                  <input
                    type="text"
                    role="searchbox"
                    inputMode="search"
                    placeholder="Search by dish or ingredient"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                    }}
                  />
                  {query ? <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={18} /></button> : null}
                </label>
              </div>

              <div className="menu-browser-heading" aria-live="polite" ref={menuResultsRef}>
                <div>
                  <p className="menu-section-kicker">Kunduz menu</p>
                  <h3>{activeGuidance.title}</h3>
                  <p>{activeGuidance.description}</p>
                </div>
                <span>{categoryItems.length} {categoryItems.length === 1 ? "dish" : "dishes"}</span>
              </div>

              {categoryItems.length ? (
                <div className="compact-menu-items">
                  {categoryItems.map((item) => (
                    <article className="compact-menu-item" key={`${item.sectionId}-${item.name}`}>
                      <button
                        type="button"
                        className={`dish-menu-button ${item.image ? "" : "dish-menu-button-photo-pending"}`}
                        onClick={() => setSelectedDish(item)}
                        aria-label={item.orderable ? `Order ${item.name}` : `View ${item.name} and call to order`}
                      >
                        <div className={`menu-dish-photo ${item.image ? "" : "menu-dish-photo-pending"}`}>
                          {item.image ? (
                            <Image
                              src={sitePath(item.image)}
                              alt={item.imageAlt ?? ""}
                              fill
                              sizes="(max-width: 560px) 116px, (max-width: 980px) 180px, 220px"
                              style={{ objectPosition: item.imagePosition }}
                            />
                          ) : (
                            <div aria-label={`Aman-approved photograph for ${item.name} is still needed`}>
                              <Image src={sitePath("/favicon.png")} alt="" width={38} height={38} unoptimized />
                              <span>Photo to confirm</span>
                            </div>
                          )}
                        </div>
                        <div className="menu-dish-copy">
                          <div className="menu-dish-title">
                            <h4>{item.name}</h4>
                            {item.native ? <span lang="fa" dir="rtl">{item.native}</span> : null}
                          </div>
                          {item.description ? <p>{item.description}</p> : null}
                          {item.recommendation ? (
                            <p className="menu-dish-recommendation">
                              <span>{item.recommendation.startsWith("Kunduz recommends:") ? "Kunduz recommends" : "Service note"}</span>{" "}
                              {item.recommendation.replace(/^Kunduz recommends:\s*/i, "")}
                            </p>
                          ) : null}
                          {item.tags?.length ? (
                            <div className="menu-dish-tags" aria-label="Dish details">
                              {item.tags.map((tag) => <span key={tag}>{tag}</span>)}
                            </div>
                          ) : null}
                          {ownerReviewMode && item.ownerReviewNote ? (
                            <div className="owner-card-note">
                              <strong>Confirm with Amon</strong>
                              <span>{item.ownerReviewNote}</span>
                            </div>
                          ) : null}
                          <footer>
                            <strong>{item.price}</strong>
                            <span>{item.orderable ? "Order" : "Call to confirm"} <ArrowRight size={16} /></span>
                          </footer>
                        </div>
                      </button>
                    </article>
                  ))}
                </div>
              ) : (
                <div className="menu-empty">
                  <ForkKnife size={30} />
                  <h3>No dish found</h3>
                  <button type="button" onClick={() => selectCategory("popular")}>Return to popular dishes</button>
                </div>
              )}

              <div className="menu-actions">
                <span />
                <button className="order-price-button" type="button" onClick={openOrder}>
                  View your order <ArrowRight size={18} />
                </button>
              </div>
              <p className="menu-note">Direct-order prices follow the menu supplied by Kunduz. Availability and pickup time are confirmed by the restaurant. For allergies or cross-contact questions, call before ordering.</p>
            </div>
          </div>
        </section>

        <section className="restaurant-details" id="visit" aria-labelledby="visit-title">
          <div className="details-photo">
            <Image src={sitePath("/images/aman-menu/kunduz-combo-plate.jpg")} alt="Kunduz Combo Plate with rice and assorted kabobs" fill sizes="(max-width: 820px) 100vw, 42vw" />
          </div>
          <div className="details-content">
            <p className="section-label">Visit and groups</p>
            <h2 id="visit-title">Visit Kunduz Kabab</h2>
            <div className="detail-cards">
              <a href={MAP_URL} target="_blank" rel="noreferrer">
                <MapPin size={26} />
                <span>Visit</span>
                <strong>3399 Clayton Rd<br />Concord, CA 94519</strong>
                <small>Open directions</small>
              </a>
              <a href={PHONE_LINK}>
                <Phone size={26} />
                <span>Call</span>
                <strong>(925) 471-0033</strong>
                <small>Confirm today’s hours</small>
              </a>
            </div>
            <div className="group-strip" id="groups">
              <UsersThree size={30} />
              <div>
                <h3>Planning a group meal?</h3>
                <p>Call with the date, time, guest count and whether the meal is dine-in, pickup or a special request.</p>
              </div>
              <a href={PHONE_LINK}>Call to plan <ArrowRight size={18} /></a>
            </div>
          </div>
        </section>
      </main>

      <footer className="site-footer">
        <a className="footer-brand" href="#top"><Image src={sitePath("/favicon.png")} alt="" width={42} height={42} unoptimized /><span>Kunduz Kabab</span></a>
        <p>Afghan restaurant in Concord, California · Photography by Latif Galerie</p>
        <nav aria-label="Footer navigation">
          <a href="#menu">Menu</a>
          <button type="button" onClick={openOrder}>Order</button>
          <a href={sitePath("/order")}>Check order</a>
          <a href="#visit">Visit</a>
          <a href="https://www.instagram.com/kunduzkabab/" target="_blank" rel="noreferrer"><InstagramLogo size={19} /> Instagram</a>
        </nav>
      </footer>

      <nav className="mobile-action-bar" aria-label="Quick actions">
        <a href="#menu"><ForkKnife size={20} /> Menu</a>
        <a href={MAP_URL} target="_blank" rel="noreferrer"><MapPin size={20} /> Directions</a>
        <a href={PHONE_LINK}><Phone size={20} /> Call</a>
        <button type="button" onClick={openOrder}><ArrowRight size={20} /> Order</button>
      </nav>

      <OrderExperience
        selectedDish={selectedDish}
        onCloseDish={closeDish}
        openCartRequest={openCartRequest}
        ownerReviewMode={ownerReviewMode}
      />
    </>
  );
}
