"use client";

import {
  ArrowRight,
  ForkKnife,
  InstagramLogo,
  List,
  MagnifyingGlass,
  MapPin,
  Pause,
  Phone,
  Play,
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

const HERO_SCENE_SECONDS = 3;
const HERO_SCENE_CROSSFADE_OFFSET = 0.45;

const heroScenes = [
  {
    title: "Lamb & chicken kabobs",
    description: "Charbroiled skewers served with plain rice and fresh salad.",
  },
  {
    title: "Bolani",
    description: "Stuffed flatbread with leeks, potato or pumpkin, served with yogurt and chutney.",
  },
  {
    title: "Chapli & chicken kabob",
    description: "Seasoned ground beef patties and marinated chicken with rice and salad.",
  },
  {
    title: "Lamb tikka & chicken",
    description: "Lamb shish and marinated chicken, charbroiled with house seasoning.",
  },
  {
    title: "A mixed grill plate",
    description: "Lamb and chicken kabobs laid over rice with salad alongside.",
  },
  {
    title: "Shami & chicken kabob",
    description: "Seasoned ground beef and chicken breast, charbroiled with rice and salad.",
  },
] as const;

const popularDishNames = [
  "Bolani",
  "Manto",
  "Combo Kabob Plate",
  "Chicken Kabob",
  "Chapli Kabob",
  "Qabili Pallau",
  "Muling Pallau",
  "Sheer Yakh",
];

const shortCategoryLabels: Record<string, string> = {
  appetizers: "Appetizers",
  "vegetables-soups-salads": "Veg & soups",
  kabobs: "Kabobs",
  rice: "Rice",
  "burgers-wraps": "Burgers & wraps",
  dessert: "Dessert",
  drinks: "Drinks",
};

const popularItems = popularDishNames
  .map((name) => orderMenuItems.find((item) => item.name === name))
  .filter((item): item is OrderDish => Boolean(item));

export default function Home() {
  const videoRef = useRef<HTMLVideoElement>(null);
  const menuResultsRef = useRef<HTMLDivElement>(null);
  const [activeCategory, setActiveCategory] = useState("popular");
  const [query, setQuery] = useState("");
  const [isPlaying, setIsPlaying] = useState(false);
  const [motionAllowed, setMotionAllowed] = useState(false);
  const [activeHeroScene, setActiveHeroScene] = useState(0);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [selectedDish, setSelectedDish] = useState<OrderDish | null>(null);
  const [openCartRequest, setOpenCartRequest] = useState(0);

  const closeDish = useCallback(() => setSelectedDish(null), []);
  const openOrder = () => {
    setMobileMenuOpen(false);
    setOpenCartRequest((current) => current + 1);
  };

  useEffect(() => {
    const preference = window.matchMedia("(prefers-reduced-motion: reduce)");

    const syncMotion = () => {
      const allowMotion = !preference.matches;
      setMotionAllowed(allowMotion);

      if (!videoRef.current) return;
      if (allowMotion) {
        videoRef.current.play().catch(() => setIsPlaying(false));
      } else {
        videoRef.current.pause();
        videoRef.current.currentTime = 0;
        setActiveHeroScene(0);
        setIsPlaying(false);
      }
    };

    syncMotion();
    preference.addEventListener("change", syncMotion);
    return () => preference.removeEventListener("change", syncMotion);
  }, []);

  const categoryItems = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase();

    if (normalizedQuery) {
      return orderMenuItems.filter((item) => dishMatchesQuery(item, normalizedQuery));
    }

    if (activeCategory === "popular") return popularItems;
    return orderMenuItems.filter((item) => item.sectionId === activeCategory);
  }, [activeCategory, query]);

  const activeLabel = query
    ? `Search results for “${query.trim()}”`
    : activeCategory === "popular"
      ? "Popular dishes"
      : shortCategoryLabels[activeCategory];

  const selectCategory = (category: string) => {
    setActiveCategory(category);
    setQuery("");
    window.requestAnimationFrame(() => {
      menuResultsRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
    });
  };

  const toggleMotion = async () => {
    if (!videoRef.current) return;
    if (videoRef.current.paused) {
      setMotionAllowed(true);
      await videoRef.current.play().catch(() => setIsPlaying(false));
    } else {
      videoRef.current.pause();
    }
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
            autoPlay={motionAllowed}
            muted
            loop
            playsInline
            preload="metadata"
            disablePictureInPicture
            aria-hidden="true"
            poster={sitePath("/images/gallery/hero-table-film-desktop.jpg")}
            onLoadedMetadata={() => {
              setActiveHeroScene(0);
              if (motionAllowed) {
                videoRef.current?.play().catch(() => setIsPlaying(false));
              }
            }}
            onTimeUpdate={(event) => syncHeroScene(event.currentTarget.currentTime)}
            onSeeked={(event) => syncHeroScene(event.currentTarget.currentTime)}
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
          >
            <source media="(max-width: 820px)" src={sitePath("/videos/kunduz-table-film-mobile.mp4")} type="video/mp4" />
            <source src={sitePath("/videos/kunduz-table-film-desktop.mp4")} type="video/mp4" />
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

          <button
            className="motion-button"
            type="button"
            onClick={toggleMotion}
            aria-label={isPlaying ? "Pause background film" : "Play background film"}
          >
            {isPlaying ? <Pause size={18} weight="fill" /> : <Play size={18} weight="fill" />}
          </button>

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
              <strong>Choose a dish. Make it yours. Add it to your order.</strong>
              <p>Pickup at 3399 Clayton Rd. Payment is collected at the restaurant.</p>
            </div>
          </header>

          <div className="menu-shell">
            <div className="menu-browser">
              <div className="menu-toolbar">
                <div className="menu-tabs" aria-label="Menu categories">
                  <button type="button" className={activeCategory === "popular" && !query ? "active" : undefined} aria-pressed={activeCategory === "popular" && !query} onClick={() => selectCategory("popular")}>Popular</button>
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
                    placeholder="Search dishes"
                    value={query}
                    onChange={(event) => {
                      setQuery(event.target.value);
                    }}
                  />
                  {query ? <button type="button" aria-label="Clear search" onClick={() => setQuery("")}><X size={18} /></button> : null}
                </label>
              </div>

              <div className="menu-browser-heading" aria-live="polite" ref={menuResultsRef}>
                <h3>{activeLabel}</h3>
                <span>{categoryItems.length} {categoryItems.length === 1 ? "dish" : "dishes"}</span>
              </div>

              {categoryItems.length ? (
                <div className="compact-menu-items">
                  {categoryItems.map((item) => (
                    <article className="compact-menu-item" key={`${item.sectionId}-${item.name}`}>
                      <button
                        type="button"
                        className={`dish-menu-button ${item.image ? "" : "dish-menu-button-no-image"}`}
                        onClick={() => setSelectedDish(item)}
                        aria-label={item.orderable ? `Order ${item.name}` : `View ${item.name} and call to order`}
                      >
                        {item.image ? (
                          <span className="menu-dish-thumb">
                            <Image src={item.image} alt="" fill sizes="92px" />
                          </span>
                        ) : null}
                        <div className="menu-dish-copy">
                          <div className="menu-dish-title">
                            <h4>{item.name}</h4>
                            {item.native ? <span lang="fa" dir="rtl">{item.native}</span> : null}
                          </div>
                          {item.description ? <p>{item.description}</p> : null}
                          <footer>
                            <strong>{item.price}</strong>
                            <span>{item.orderable ? "Add to cart" : "View & call"} <ArrowRight size={16} /></span>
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
            <Image src={sitePath("/images/gallery/zfc-0202.jpg")} alt="Kunduz Kabab mixed grill plate" fill sizes="(max-width: 820px) 100vw, 42vw" />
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
      />
    </>
  );
}
