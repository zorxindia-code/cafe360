import BentoMotion from "./BentoMotion";
import BentoVideo from "./BentoVideo";
import { content } from "@/data/content";
import { galleryById } from "@/data/gallery";
import GalleryImage from "@/components/gallery/GalleryImage";

/**
 * The 360 mark, from the supplied solid "360" artwork (1000 x 423): its "36", and its zero with the
 * counter filled, which then carries one supplied white detail at a time (work, pet, diet, community friendly).
 * The details are drawn at the artwork's own scale, so each sits at its own pixel size, centred on
 * the zero (148.5, 211.5 of its 297 x 423 box).
 */
const ZERO = { w: 297, h: 423, cx: 148.5, cy: 211.5 };
const zeros = [
  { src: "/images/360/zero-work.png", w: 61, h: 171 },
  { src: "/images/360/zero-pet.png", w: 208, h: 183 },
  { src: "/images/360/zero-diet.png", w: 165, h: 345 },
  // the smile of the supplied 360-community mark (public/images/weare/360-community.png), at its own
  // pixels, in a box centred on the zero
  { src: "/images/360/zero-community.png", w: 195, h: 239 },
];
const pct = (v: number, of: number) => `${((v / of) * 100).toFixed(3)}%`;

/**
 * The bento collage: seven tiles in three columns (about 52 / 21 / 27 per cent).
 * Left: WELLNESS CAFE over the smoothie portrait and the cafe film. Middle: the pet-friendly photo over 360.
 * Right: VIBE over the smoothie bowl. The 360's zero takes on the work, pet, diet and community friendly details in turn.
 */
export default function Bento() {
  const { wellness, vibe } = content.bento;
  const v = vibe.split("");
  return (
    <BentoMotion className="bento wrap" aria-label="Wellness cafe">
      <div className="bt-col bt-left">
        <div className="b b-well"><p className="display"><span className="b-well-mask"><span className="b-well-txt">{wellness}</span></span></p></div>
        <div className="b b-woman">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP cutout */}
          <img className="b-photo" src="/images/bento/smoothie-man.webp" srcSet="/images/bento/smoothie-man-640.webp 640w, /images/bento/smoothie-man.webp 1122w" sizes="(max-width: 760px) 48vw, 26vw" width={1122} height={1402} alt="Smiling man holding a CAFE360 berry smoothie, with an acai bowl on the table beside him" loading="lazy" decoding="async" draggable={false} />
        </div>
        <div className="b b-video"><BentoVideo label="Latte art being poured and French toast being plated" /></div>
      </div>
      <div className="bt-col bt-mid">
        <div className="b b-chef">
          {/* eslint-disable-next-line @next/next/no-img-element -- pre-sized WebP */}
          <img className="b-photo" src="/images/bento/pet-friendly.webp" srcSet="/images/bento/pet-friendly-640.webp 640w, /images/bento/pet-friendly.webp 1057w" sizes="(max-width: 760px) 48vw, 21vw" width={1057} height={1488} alt="Woman petting her dog on a black banquette in the pet-friendly CAFE360 lounge" loading="lazy" decoding="async" draggable={false} />
        </div>
        <div className="b b-360">
          <p className="b360-mark">
            <span className="sr-only">360</span>
            {/* eslint-disable-next-line @next/next/no-img-element -- the supplied artwork */}
            <img className="b360-36" src="/images/360/three-six.webp" width={654} height={423} alt="" aria-hidden="true" loading="lazy" decoding="async" draggable={false} />
            <span className="b360-zero" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- the supplied artwork */}
              <img className="b360-body" src="/images/360/zero.webp" width={ZERO.w} height={ZERO.h} alt="" loading="lazy" decoding="async" draggable={false} />
              {zeros.map((z) => (
                <span key={z.src} className="b360-layer">
                  {/* eslint-disable-next-line @next/next/no-img-element -- the supplied artwork, at its own scale */}
                  <img src={z.src} width={z.w} height={z.h} alt="" loading="lazy" decoding="async" draggable={false}
                    style={{ left: pct(ZERO.cx - z.w / 2, ZERO.w), top: pct(ZERO.cy - z.h / 2, ZERO.h), width: pct(z.w, ZERO.w), height: pct(z.h, ZERO.h) }} />
                </span>
              ))}
            </span>
          </p>
        </div>
      </div>
      <div className="bt-col bt-right">
        <div className="b b-vibe">
          {/* One set of four letters: in the corners at rest, gathered in the centre before (BentoMotion) */}
          <p className="b-vibe-word" aria-hidden="true">
            {v.map((c, i) => <span key={i} className={`vc vc-${i}`}>{c}</span>)}
          </p>
          <p className="sr-only">{vibe}</p>
        </div>
        <div className="b b-bowl"><GalleryImage className="b-photo" item={galleryById("bowl-blue-crash-new")} sizes="(max-width: 760px) 100vw, 28vw" /></div>
      </div>
    </BentoMotion>
  );
}
