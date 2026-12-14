"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MapContainer, TileLayer, Marker, Popup, useMap, useMapEvents } from "react-leaflet";
import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { placeholderPhoto } from "@/lib/placeholder";
import MapPhotoViewer, { type MapPhoto } from "@/components/MapPhotoViewer";
import { useLang } from "@/lib/i18n/context";

const ICON = L.icon({
  iconRetinaUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png",
  iconUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png",
  shadowUrl: "https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

const GALLERY_ICON = L.divIcon({
  className: "sitmeir-gallery-pin",
  html: '<span aria-hidden="true" style="display:flex;align-items:center;justify-content:center;width:30px;height:30px;border-radius:9999px;background:#C5A45C;color:#0E2E29;border:2px solid #FFFFFF;box-shadow:0 2px 8px rgba(0,0,0,.28);font-size:14px;line-height:1">★</span>',
  iconSize: [30, 30],
  iconAnchor: [15, 15],
  popupAnchor: [0, -14],
});

type Attraction = {
  name: string;
  coords: [number, number];
  category: string;
  desc: string;
  image: string;
  fallbackSeed: string;
  gallerySeeds?: string[];
  tourSlug?: string;
};

const WM = "https://upload.wikimedia.org/wikipedia/commons/thumb";

// Real photos from Wikimedia Commons (Unguja's tourist attractions).
const ATTRACTIONS: Attraction[] = [
  {
    name: "Stone Town",
    coords: [-6.1627, 39.1892],
    category: "Culture",
    desc: "UNESCO World Heritage old town — winding coral-stone alleys, carved Zanzibari doors, bazaars and rooftop cafés.",
    image: `${WM}/1/11/Puerto_de_Stone_Town%2C_Zanz%C3%ADbar%2C_Tanzania%2C_2024-05-31%2C_DD_02.jpg/500px-Puerto_de_Stone_Town%2C_Zanz%C3%ADbar%2C_Tanzania%2C_2024-05-31%2C_DD_02.jpg`,
    fallbackSeed: "sitmeir_real_11",
  },
  {
    name: "House of Wonders (Beit al-Ajaib)",
    coords: [-6.1609, 39.1896],
    category: "Culture",
    desc: "Barghash's grand 1883 palace on the seafront — Stone Town's tallest and first building with electricity and an elevator.",
    image: `${WM}/7/71/House_of_Wonders%2C_Stone_Town.jpg/500px-House_of_Wonders%2C_Stone_Town.jpg`,
    fallbackSeed: "stonetown_real_04",
  },
  {
    name: "Old Fort (Ngome Kongwe)",
    coords: [-6.1621, 39.1895],
    category: "Culture",
    desc: "17th-century Omani fort on Mizingani Road housing a cultural centre, courtyard cafés and an amphitheatre.",
    image: `${WM}/5/58/Old_Fort_Zanzibar%2C_2010.jpg/500px-Old_Fort_Zanzibar%2C_2010.jpg`,
    fallbackSeed: "stonetown_real_05",
  },
  {
    name: "Christ Church Cathedral (St. Monica's)",
    coords: [-6.1635, 39.1936],
    category: "Culture",
    desc: "Anglican cathedral built on the site of the old slave market — its altar marks where the whipping post stood.",
    image: `${WM}/b/b1/Christ_Church_Stone_Town_Zanzibar.jpg/500px-Christ_Church_Stone_Town_Zanzibar.jpg`,
    fallbackSeed: "stonetown_real_14",
  },
  {
    name: "Darajani Market",
    coords: [-6.1633, 39.1948],
    category: "Culture",
    desc: "Stone Town's busiest bazaar — piles of spices, fresh fish, meat and produce in the heart of the old town.",
    image: `${WM}/f/ff/Darajani_Market_%2CZanzibar.jpg/500px-Darajani_Market_%2CZanzibar.jpg`,
    fallbackSeed: "gallery-market",
  },
  {
    name: "Forodhani Gardens",
    coords: [-6.1618, 39.1908],
    category: "Food",
    desc: "Waterfront seafront gardens famed for the nightly street-food market — Zanzibar pizza, seafood kebabs and sugarcane juice.",
    image: `${WM}/d/db/Forodhani_jubilee_gardens_Zanzibar.jpg/500px-Forodhani_jubilee_gardens_Zanzibar.jpg`,
    fallbackSeed: "zanzibar_ai_24",
  },
  {
    name: "Spice Farms (Kizimbani / Kidichi)",
    coords: [-6.1273, 39.2544],
    category: "Food",
    desc: "The original Spice Island plantations — guided tours tasting clove, vanilla, cinnamon, nutmeg and cardamom.",
    image: `${WM}/b/bf/Spice_farm%2C_Zanzibar.jpg/500px-Spice_farm%2C_Zanzibar.jpg`,
    fallbackSeed: "spice-farm",
  },
  {
    name: "Jozani Forest (Jozani-Chwaka Bay NP)",
    coords: [-6.2664, 39.3903],
    category: "Nature",
    desc: "Zanzibar's only national park — home to the red colobus monkey and mangrove boardwalks above the bay.",
    image: `${WM}/1/1f/Colobo_rojo_de_Zanz%C3%ADbar_%28Piliocolobus_kirkii%29%2C_parque_nacional_de_la_Bah%C3%ADa_Jozani_Chwaka%2C_Zanz%C3%ADbar%2C_Tanzania%2C_2024-06-02%2C_DD_17.jpg/500px-Colobo_rojo_de_Zanz%C3%ADbar_%28Piliocolobus_kirkii%29%2C_parque_nacional_de_la_Bah%C3%ADa_Jozani_Chwaka%2C_Zanz%C3%ADbar%2C_Tanzania%2C_2024-06-02%2C_DD_17.jpg`,
    fallbackSeed: "jozani-forest",
  },
  {
    name: "Prison Island (Changuu)",
    coords: [-6.1206, 39.1698],
    category: "Ocean",
    desc: "Offshore island once a quarantine station — giant Aldabra tortoises, a historic prison and calm coral snorkelling.",
    image: `${WM}/7/7e/Aldabra_giant_tortoises_on_Changuu.jpg/500px-Aldabra_giant_tortoises_on_Changuu.jpg`,
    fallbackSeed: "prisonisland-1",
  },
  {
    name: "Nakupenda Sandbank",
    coords: [-6.095, 39.185],
    category: "Ocean",
    desc: "A blinding white sandbar that appears at low tide off Stone Town — barbecue lunch, swimming and shallow turquoise water.",
    image: `${WM}/e/e2/PAJE%2C_Zanzibar.jpg/500px-PAJE%2C_Zanzibar.jpg`,
    fallbackSeed: "gallery-beach-sandbank",
  },
  {
    name: "Safari Blue (Fumba / Menai Bay)",
    coords: [-6.3036, 39.3231],
    category: "Ocean",
    desc: "Full-day dhow adventure from Fumba — Menai Bay Conservation Area, snorkelling and lagoon sandbanks.",
    image: `${WM}/9/97/Course_de_bateaux_Jambiani%2C_Zanzibar_3.jpg/500px-Course_de_bateaux_Jambiani%2C_Zanzibar_3.jpg`,
    fallbackSeed: "safariblue-1",
  },
  {
    name: "Kizimkazi (Dolphin Tours & Ancient Mosque)",
    coords: [-6.4528, 39.3492],
    category: "Ocean",
    desc: "Southern fishing village for dolphin-spotting boat trips and the 12th-century Kizimkazi Mosque, one of East Africa's oldest.",
    image: `${WM}/3/35/Calligraphy_at_historic_Kizimkazi_Mosque%2C_Kusini_DC%2C_South_Zanzibar%2C_Tanzania.jpg/500px-Calligraphy_at_historic_Kizimkazi_Mosque%2C_Kusini_DC%2C_South_Zanzibar%2C_Tanzania.jpg`,
    fallbackSeed: "zanzibar_ai_13",
  },
  {
    name: "Mnemba Atoll (Mnemba Island)",
    coords: [-5.815, 39.3853],
    category: "Ocean",
    desc: "Iconic private island atoll with Unguja's best reef snorkelling, diving and seasonal dolphin pods.",
    image: `${WM}/a/ae/Mnemba_Island_-_Zanzibar_-_Flickr_-_Jorge_Lascar.jpg/500px-Mnemba_Island_-_Zanzibar_-_Flickr_-_Jorge_Lascar.jpg`,
    fallbackSeed: "zanzibar_mnemba_island",
  },
  {
    name: "Nungwi",
    coords: [-5.7258, 39.2997],
    category: "Beach",
    desc: "North-coast village of dhow builders — sunset dhows, the Mnarani turtles and swim-friendly calm water.",
    image: `${WM}/f/f5/Nungwi-Beach-Zanzibar.jpg/500px-Nungwi-Beach-Zanzibar.jpg`,
    fallbackSeed: "sitmeir_real_01",
  },
  {
    name: "Kendwa",
    coords: [-5.7472, 39.2889],
    category: "Beach",
    desc: "Relaxed northwest beach famous for full-moon parties and swimming in the shallows at any tide.",
    image: `${WM}/d/d6/Kendwa_Beach_%28Sunset_Kendwa_Hotel%29.JPG/500px-Kendwa_Beach_%28Sunset_Kendwa_Hotel%29.JPG`,
    fallbackSeed: "sitmeir_real_08",
  },
  {
    name: "Paje",
    coords: [-6.3164, 39.3553],
    category: "Beach",
    desc: "The kitesurfing capital of the southeast — wide tidal lagoon, boisterous trade winds and beachfront cafés.",
    image: `${WM}/e/e2/PAJE%2C_Zanzibar.jpg/500px-PAJE%2C_Zanzibar.jpg`,
    fallbackSeed: "sitmeir_real_03",
  },
  {
    name: "Jambiani",
    coords: [-6.3828, 39.3664],
    category: "Beach",
    desc: "Quiet fishing villages, long white-sand beaches and the local tradition of seaweed farming.",
    image: `${WM}/8/85/Harvesting_seaweed_in_Jambiani.jpg/500px-Harvesting_seaweed_in_Jambiani.jpg`,
    fallbackSeed: "zanzibar_ai_15",
  },
  {
    name: "Matemwe",
    coords: [-5.8706, 39.3697],
    category: "Beach",
    desc: "Serene northeast beach that feels a world away — the launch point for trips to Mnemba Atoll.",
    image: `${WM}/d/d6/Kendwa_Beach_%28Sunset_Kendwa_Hotel%29.JPG/500px-Kendwa_Beach_%28Sunset_Kendwa_Hotel%29.JPG`,
    fallbackSeed: "sitmeir_real_01",
  },
  {
    name: "Kiwengwa",
    coords: [-5.9844, 39.3658],
    category: "Beach",
    desc: "Lively northeast beach village with a long white shoreline, resorts, restaurants and reef snorkelling.",
    image: `${WM}/f/f5/Nungwi-Beach-Zanzibar.jpg/500px-Nungwi-Beach-Zanzibar.jpg`,
    fallbackSeed: "zanzibar_ai_09",
  },
  {
    name: "Michamvi / Pingwe (The Rock Restaurant)",
    coords: [-6.2499, 39.4122],
    category: "Beach",
    desc: "Southeast coast around Michamvi and Pingwe — the famous Rock Restaurant sits on its own offshore islet at high tide.",
    image: `${WM}/e/e2/PAJE%2C_Zanzibar.jpg/500px-PAJE%2C_Zanzibar.jpg`,
    fallbackSeed: "zanzibar_ai_10",
  },

  // ── Added from the SITMEIR gallery: tap these gold pins for full photos + booking ──
  {
    name: "Nungwi Sunset Point",
    coords: [-5.7258, 39.2997],
    category: "Sunset",
    desc: "The north-coast horizon our guests photograph most — golden hour over the dhows and a calm swim before dinner.",
    image: placeholderPhoto("gallery-sunset", 480, 270),
    fallbackSeed: "gallery-sunset",
    gallerySeeds: ["gallery-sunset", "sitmeir_real_01", "dhow_cruise_02"],
    tourSlug: "sunset-dhow-cruise",
  },
  {
    name: "Dhow Sunset Sail — Stone Town Harbour",
    coords: [-6.1607, 39.192],
    category: "Sunset",
    desc: "Traditional wooden dhows leaving the old harbour for the evening light — the gallery's sunset collection.",
    image: placeholderPhoto("dhow_cruise_01", 480, 270),
    fallbackSeed: "dhow_cruise_01",
    gallerySeeds: ["dhow_cruise_01", "dhow_cruise_04", "dhow_cruise_15"],
    tourSlug: "sunset-dhow-cruise",
  },
  {
    name: "Stone Town Carved Doors",
    coords: [-6.1632, 39.1901],
    category: "Culture",
    desc: "The bronze-studded doors and coral-stone alleys photographed throughout our Stone Town walks.",
    image: placeholderPhoto("stonetown_real_01", 480, 270),
    fallbackSeed: "stonetown_real_01",
    gallerySeeds: ["stonetown_real_01", "zanzibar_ai_02", "gallery-stonetown-door"],
    tourSlug: "stone-town-walking-tour",
  },
  {
    name: "Spice Tasting at Kizimbani",
    coords: [-6.1273, 39.2544],
    category: "Food",
    desc: "Clove, vanilla, cinnamon and fresh fruit straight from the farm — the spice-gallery collection.",
    image: placeholderPhoto("zanzibar_spice_01", 480, 270),
    fallbackSeed: "zanzibar_spice_01",
    gallerySeeds: ["zanzibar_spice_01", "zanzibar_spice_07", "zanzibar_ai_04"],
    tourSlug: "spice-farm-tour",
  },
  {
    name: "Jozani Red Colobus Trail",
    coords: [-6.2664, 39.3903],
    category: "Nature",
    desc: "Close-up encounters with Zanzibar's endemic red colobus monkeys along the forest boardwalk.",
    image: placeholderPhoto("zanzibar_jozani_02", 480, 270),
    fallbackSeed: "zanzibar_jozani_02",
    gallerySeeds: ["zanzibar_jozani_02", "zanzibar_jozani_05", "zanzibar_jozani_06"],
    tourSlug: "jozani-forest-tour",
  },
  {
    name: "Prison Island Tortoise Sanctuary",
    coords: [-6.1206, 39.1698],
    category: "Nature",
    desc: "Aldabra giant tortoises roaming the island grounds — the gentlest stop on the short boat ride from town.",
    image: placeholderPhoto("prison_island_03", 480, 270),
    fallbackSeed: "prison_island_03",
    gallerySeeds: ["prison_island_03", "prison_island_06", "prison_island_16"],
    tourSlug: "prison-island-tour",
  },
  {
    name: "Menai Bay Sandbank",
    coords: [-6.28, 39.36],
    category: "Ocean",
    desc: "The low-tide sandbank and reef where Safari Blue stops for swimming, snorkelling and a beach lunch.",
    image: placeholderPhoto("safari_blue_02", 480, 270),
    fallbackSeed: "safari_blue_02",
    gallerySeeds: ["safari_blue_02", "safari_blue_06", "safari_blue_08"],
    tourSlug: "safari-blue",
  },
  {
    name: "Mnemba Dolphin Safari",
    coords: [-5.815, 39.3853],
    category: "Ocean",
    desc: "Dolphins and crystal water at the atoll — the images from our dolphin tour, including the SITMEIR cover photo.",
    image: placeholderPhoto("dolphin_main", 480, 270),
    fallbackSeed: "dolphin_main",
    gallerySeeds: ["dolphin_main", "dolphin_01", "dolphin_05"],
    tourSlug: "mnemba-dolphin-tour",
  },
  {
    name: "Kizimkazi Dolphin Watch",
    coords: [-6.4528, 39.3492],
    category: "Ocean",
    desc: "Early-morning dolphin boats off the southern village — another of our most photographed encounters.",
    image: placeholderPhoto("dolphin_05", 480, 270),
    fallbackSeed: "dolphin_05",
    gallerySeeds: ["dolphin_05", "dolphin_06", "dolphin_main"],
    tourSlug: "mnemba-dolphin-tour",
  },
];

/** Re-enable scroll-zoom only after the user clicks/taps the map. */
function ScrollZoom() {
  const map = useMap();
  useMapEvents({
    click: () => map.scrollWheelZoom.enable(),
    mouseout: () => map.scrollWheelZoom.disable(),
  });
  return null;
}

/** Centre on Unguja and keep the container sized once mounted. */
function UngujaFit() {
  const map = useMap();
  useEffect(() => {
    const t1 = setTimeout(() => map.invalidateSize(), 150);
    const t2 = setTimeout(() => map.invalidateSize(), 600);
    map.setView([-6.2, 39.3], 10);
    map.fitBounds(L.latLngBounds([-6.55, 39.1], [-5.7, 39.5]).pad(0.05));
    return () => {
      clearTimeout(t1);
      clearTimeout(t2);
    };
  }, [map]);
  return null;
}

function AttractionPopup({
  a,
  onOpenPhoto,
}: {
  a: Attraction;
  onOpenPhoto: (photos: MapPhoto[], title: string, index: number) => void;
}) {
  const { t } = useLang();
  const photos = useMemo<MapPhoto[]>(
    () =>
      a.gallerySeeds
        ? a.gallerySeeds.map((seed) => ({ src: placeholderPhoto(seed, 1600, 1000), alt: `${a.name} — ${seed}` }))
        : [{ src: a.image, alt: a.name }],
    [a]
  );

  return (
    <div className={a.gallerySeeds ? "w-[270px]" : "w-[230px]"} onClick={(e) => e.stopPropagation()}>
      <button
        type="button"
        onClick={() => onOpenPhoto(photos, a.name, 0)}
        aria-label={`${t("viewFull")} — ${a.name}`}
        className="relative mb-2 block h-28 w-full overflow-hidden rounded-lg bg-stone-100 text-left"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={a.image}
          alt={a.name}
          className="h-full w-full object-cover transition-transform duration-500 hover:scale-105"
          loading="lazy"
          onError={(e) => {
            const img = e.currentTarget;
            if (img.src !== placeholderPhoto(a.fallbackSeed, 480, 270)) {
              img.src = placeholderPhoto(a.fallbackSeed, 480, 270);
            }
          }}
        />
        <span className="absolute left-1.5 top-1.5 rounded-full border border-stone-200 bg-white px-2 py-0.5 text-[10px] font-medium text-stone-700">
          {a.category}
        </span>
        <span className="absolute bottom-1.5 right-1.5 rounded-full bg-lagoon-950/90 px-2 py-1 text-[10px] font-semibold text-stone-50">
          {t("viewPhotos")}
        </span>
      </button>

      <p className="text-sm font-semibold leading-tight text-stone-900">{a.name}</p>
      <p className="mt-1 text-xs leading-relaxed text-stone-600">{a.desc}</p>

      {photos.length > 1 && (
        <div className="mt-2 flex gap-1.5">
          {photos.map((photo, i) => (
            <button
              key={photo.src}
              type="button"
              onClick={() => onOpenPhoto(photos, a.name, i)}
              aria-label={`${t("goToImage").replace("{n}", String(i + 1))} — ${a.name}`}
              className="relative h-11 w-16 shrink-0 overflow-hidden rounded-md border border-stone-200"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.src} alt="" className="h-full w-full object-cover" loading="lazy" />
            </button>
          ))}
        </div>
      )}

      <div className="mt-3 border-t border-stone-200 pt-2.5">
        {a.tourSlug ? (
          <div className="flex flex-wrap items-center gap-2">
            <Link
              href={`/book?tour=${encodeURIComponent(a.tourSlug)}`}
              className="inline-flex items-center rounded-full bg-clove-600 px-3.5 py-2 text-[11px] font-semibold text-white transition-colors hover:bg-clove-700"
            >
              {t("bookThisTour")}
            </Link>
            <Link href={`/tours/${a.tourSlug}`} className="text-[11px] font-medium text-clove-700 underline underline-offset-2">
              {t("viewTourLink")}
            </Link>
          </div>
        ) : (
          <Link href="/tours" className="text-[11px] font-medium text-clove-700 underline underline-offset-2">
            {t("findTourHere")}
          </Link>
        )}
      </div>
    </div>
  );
}

const STREET_TILES = "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png";
const SATELLITE_TILES = "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}";

export default function ZanzibarMap() {
  const { t } = useLang();
  const [base, setBase] = useState<"street" | "satellite">("street");
  const [viewer, setViewer] = useState<{ photos: MapPhoto[]; title: string; index: number } | null>(null);

  const counts = useMemo(() => {
    const c: Record<string, number> = {};
    for (const a of ATTRACTIONS) c[a.category] = (c[a.category] ?? 0) + 1;
    return c;
  }, []);

  return (
    <div className="relative h-full w-full">
      <MapContainer
        center={[-6.2, 39.3]}
        zoom={10}
        minZoom={8}
        maxZoom={18}
        scrollWheelZoom={false}
        zoomControl={true}
        className="leaflet-container-full"
      >
        <TileLayer
          attribution={
            base === "satellite"
              ? 'Tiles &copy; Esri — Source: Esri, Maxar, Earthstar Geographics'
              : '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          }
          url={base === "satellite" ? SATELLITE_TILES : STREET_TILES}
          maxZoom={base === "satellite" ? 19 : 18}
        />
        <UngujaFit />
        <ScrollZoom />

        {ATTRACTIONS.map((a) => (
          <Marker key={a.name} position={a.coords} title={a.name} icon={a.gallerySeeds ? GALLERY_ICON : ICON} zIndexOffset={a.gallerySeeds ? 1000 : 0}>
            <Popup maxWidth={a.gallerySeeds ? 290 : 250}>
              <AttractionPopup
                a={a}
                onOpenPhoto={(photos, title, index) => setViewer({ photos, title, index })}
              />
            </Popup>
          </Marker>
        ))}
      </MapContainer>

      {/* Satellite toggle */}
      <div className="absolute right-4 top-4 z-[500] flex flex-row gap-1 rounded-xl border border-stone-200 bg-white p-1 shadow-card">
        {(
          [
            { key: "street", label: t("mapToggle") },
            { key: "satellite", label: t("satellite") },
          ] as const
        ).map((b) => (
          <button
            key={b.key}
            type="button"
            onClick={() => setBase(b.key)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-colors ${
              base === b.key ? "bg-clove-600 text-white" : "text-stone-700 hover:bg-stone-100"
            }`}
          >
            {b.label}
          </button>
        ))}
      </div>

      {/* Legend */}
      <div className="absolute bottom-5 left-4 z-[500] hidden rounded-xl border border-stone-200 bg-white p-3 text-xs text-stone-700 shadow-card md:block">
        <p className="font-semibold text-stone-900 mb-1.5">{t("attractionsUnguja")}</p>
        <ul className="space-y-1">
          {Object.entries(counts).map(([cat, n]) => (
            <li key={cat} className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-clove-600" /> {cat} ({n})
            </li>
          ))}
        </ul>
        <p className="mt-2 flex items-center gap-2 text-stone-500">
          <span className="inline-flex h-4 w-4 items-center justify-center rounded-full bg-saffron-400 text-[9px] text-lagoon-950">★</span>
          {t("galleryPinsHint")}
        </p>
        <p className="mt-1 text-stone-500">{t("tapPinHint")}</p>
      </div>

      {viewer && (
        <MapPhotoViewer
          photos={viewer.photos}
          index={viewer.index}
          title={viewer.title}
          onIndexChange={(index) => setViewer((v) => (v ? { ...v, index } : null))}
          onClose={() => setViewer(null)}
        />
      )}
    </div>
  );
}
