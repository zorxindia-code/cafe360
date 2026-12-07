import BentoMotion from "./BentoMotion";
import BentoVideo from "./BentoVideo";
import { content } from "@/data/content";
import { galleryById } from "@/data/gallery";
import { logo } from "@/lib/brand";
import GalleryImage from "@/components/gallery/GalleryImage";

/** The brand-value icons: the same rounded shape as the zero of 360, so each can stand in for it. */
const zeros = [
  { src: "/images/brand-values/work-friendly.png", name: "work friendly" },
  { src: "/images/brand-values/pet-friendly.png", name: "pet friendly" },
  { src: "/images/brand-values/diet-friendly.png", name: "diet friendly" },
];

/**
 * The bento collage: seven tiles in three columns (about 52 / 21 / 27 per cent).
 * Left: WELLNESS CAFE over the acai-bowl portrait and the coffee-pour loop. Middle: the chef over 360.
 * Right: VIBE over the smoothie bowl. The 360 is the official wordmark's own "36"; its zero is the
 * work, pet and diet friendly icons in turn.
 * The chef picture is a stand-in taken from the design reference until the real photo is supplied.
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
          <img className="b-photo" src="/images/bento/acai-woman.webp" srcSet="/images/bento/acai-woman-640.webp 640w, /images/bento/acai-woman.webp 1086w" sizes="(max-width: 760px) 48vw, 26vw" width={1086} height={1448} alt="Smiling woman in red sportswear holding an acai bowl" loading="lazy" decoding="async" draggable={false} />
        </div>
        <div className="b b-video"><BentoVideo label="Barista pouring latte art into a cup" /></div>
      </div>
      <div className="bt-col bt-mid">
        <div className="b b-chef" data-placeholder="">
          {/* eslint-disable-next-line @next/next/no-img-element -- stand-in until the real photo arrives */}
          <img className="b-photo" src="/images/bento/chef-reference.webp" width={254} height={394} alt="Chef preparing food in the kitchen" loading="lazy" decoding="async" draggable={false} />
        </div>
        <div className="b b-360">
          <p className="b360-mark">
            <span className="sr-only">360</span>
            <span className="b360-36" aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element -- exact brand file, cropped */}
              <img src={logo.src} width={logo.width} height={logo.height} alt="" loading="lazy" decoding="async" draggable={false} />
            </span>
            <span className="b360-zero" aria-hidden="true">
              {zeros.map((z) => (
                // eslint-disable-next-line @next/next/no-img-element -- the supplied artwork
                <img key={z.src} src={z.src} width={378} height={525} alt="" loading="lazy" decoding="async" draggable={false} />
              ))}
            </span>
          </p>
        </div>
      </div>
      <div className="bt-col bt-right">
        <div className="b b-vibe">
          <p className="b-vibe-word" aria-hidden="true">
            {v.map((c, i) => <span key={`a${i}`} className={`vc vc-${i}`}>{c}</span>)}
            <span className="vibe-mid">{v.map((c, i) => <span key={`m${i}`}>{c}</span>)}</span>
          </p>
          <p className="sr-only">{vibe}</p>
        </div>
        <div className="b b-bowl"><GalleryImage className="b-photo" item={galleryById("bowl-blue-crash-new")} sizes="(max-width: 760px) 100vw, 28vw" /></div>
      </div>
    </BentoMotion>
  );
}
