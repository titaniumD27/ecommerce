// "use client"

// import Link from "next/link"
// import type { CSSProperties } from "react"
// import { useEffect, useRef, useState } from "react"
// import type { SearchClient } from "instantsearch.js"
// import { Configure, InstantSearch, useHits, useInstantSearch } from "react-instantsearch"

// import { PRODUCT_INDEX_NAME, searchClient } from "../../../../lib/search-client"

// type ProductHit = {
//   objectID?: string
//   title?: string
//   handle?: string
//   thumbnail?: string | null
//   [key: string]: unknown
// }

// type ProductGridProps = {
//   currencyCode: string
// }

// type ProductCardsProps = {
//   isMobile: boolean
//   isVisible: boolean
// }

// function ProductCards({ isMobile, isVisible }: ProductCardsProps) {
//   const { hits } = useHits<ProductHit>()
//   const { status, error } = useInstantSearch()
//   const isLoading = status === "loading" || status === "stalled"
//   const products = hits.filter((hit) => Boolean(hit.handle && hit.thumbnail)).slice(0, 5)

//   const mosaicStyle: CSSProperties = {
//     display: "grid",
//     width: "100%",
//     gridTemplateColumns: isMobile
//       ? "minmax(0, 2fr) minmax(0, 1fr)"
//       : "minmax(0, 2fr) repeat(2, minmax(0, 1fr))",
//     gridTemplateAreas: isMobile
//       ? '"hero small-1" "hero small-2"'
//       : '"hero small-1 small-2" "hero small-3 small-4"',
//     gap: isMobile ? 3 : 4,
//     alignItems: "start",
//   }

//   if (error) {
//     return (
//       <div
//         role="alert"
//         style={{ padding: "32px 16px", color: "#77766f", textAlign: "center", fontFamily: "Arial, sans-serif" }}
//       >
//         Products couldn’t be loaded right now. Please try again in a moment.
//       </div>
//     )
//   }

//   if (isLoading && products.length === 0) {
//     const skeletonCount = isMobile ? 3 : 5
//     return (
//       <div style={mosaicStyle} aria-label="Loading products" aria-busy="true">
//         {Array.from({ length: skeletonCount }, (_, index) => (
//           <div
//             key={index}
//             style={{
//               gridArea: index === 0 ? "hero" : `small-${index}`,
//               aspectRatio: "1 / 1",
//               width: "100%",
//               backgroundColor: "#e9eae8",
//               opacity: isVisible ? 1 : 0,
//               transform: isVisible ? "translateY(0)" : "translateY(16px)",
//               transition: `opacity 600ms ease ${index * 55}ms, transform 600ms ease ${index * 55}ms`,
//             }}
//           />
//         ))}
//       </div>
//     )
//   }

//   if (products.length === 0) {
//     return (
//       <div
//         role="status"
//         style={{ padding: "32px 16px", color: "#77766f", textAlign: "center", fontFamily: "Arial, sans-serif" }}
//       >
//         No products are available in this collection yet.
//       </div>
//     )
//   }

//   return (
//     <div style={mosaicStyle}>
//       {products.map((hit, index) => {
//         const area = index === 0 ? "hero" : `small-${index}`
//         const cardStyle: CSSProperties = {
//           gridArea: area,
//           minWidth: 0,
//           width: "100%",
//           opacity: isVisible ? 1 : 0,
//           transform: isVisible ? "translateY(0)" : "translateY(18px)",
//           transition: `opacity 650ms ease ${index * 55}ms, transform 650ms cubic-bezier(.2,.7,.2,1) ${index * 55}ms`,
//           display: isMobile && index > 2 ? "none" : "block",
//         }

//         return (
//           <ProductTile
//             key={hit.objectID ?? hit.handle ?? index}
//             hit={hit}
//             cardStyle={cardStyle}
//           />
//         )
//       })}
//     </div>
//   )
// }

// type ProductTileProps = {
//   hit: ProductHit
//   cardStyle: CSSProperties
// }

// function ProductTile({ hit, cardStyle }: ProductTileProps) {
//   const [isHovered, setIsHovered] = useState(false)

//   return (
//     <div style={cardStyle}>
//       <Link
//         href={`/products/${hit.handle}`}
//         aria-label={`View ${hit.title ?? "product"}`}
//         onMouseEnter={() => setIsHovered(true)}
//         onMouseLeave={() => setIsHovered(false)}
//         onFocus={() => setIsHovered(true)}
//         onBlur={() => setIsHovered(false)}
//         style={{
//           display: "block",
//           width: "100%",
//           overflow: "hidden",
//           outlineOffset: "-2px",
//         }}
//       >
//         <div
//           style={{
//             position: "relative",
//             width: "100%",
//             aspectRatio: "1 / 1",
//             overflow: "hidden",
//             backgroundColor: "#e9eae8",
//             borderRadius: 0,
//           }}
//         >
//           <img
//             src={hit.thumbnail ?? ""}
//             alt={hit.title ?? "Clothing product"}
//             loading="eager"
//             decoding="async"
//             style={{
//               display: "block",
//               width: "100%",
//               height: "100%",
//               objectFit: "cover",
//               objectPosition: "center",
//               padding: 0,
//               margin: 0,
//               border: 0,
//               borderRadius: 0,
//               transform: isHovered ? "scale(1.025)" : "scale(1)",
//               transition: "transform 700ms cubic-bezier(.2,.65,.25,1)",
//             }}
//           />
//         </div>
//       </Link>
//     </div>
//   )
// }

// export default function ProductGrid(_props: ProductGridProps) {
//   const sectionRef = useRef<HTMLElement | null>(null)
//   const [isVisible, setIsVisible] = useState(false)
//   const [isMobile, setIsMobile] = useState(false)

//   useEffect(() => {
//     const mediaQuery = window.matchMedia("(max-width: 767px)")
//     const updateLayout = () => setIsMobile(mediaQuery.matches)

//     updateLayout()
//     mediaQuery.addEventListener("change", updateLayout)
//     return () => mediaQuery.removeEventListener("change", updateLayout)
//   }, [])

//   useEffect(() => {
//     const section = sectionRef.current
//     if (!section) return

//     if (!("IntersectionObserver" in window)) {
//       setIsVisible(true)
//       return
//     }

//     const observer = new IntersectionObserver(
//       ([entry]) => {
//         if (entry.isIntersecting) {
//           setIsVisible(true)
//           observer.disconnect()
//         }
//       },
//       { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
//     )

//     observer.observe(section)
//     return () => observer.disconnect()
//   }, [])

//   return (
//     <section
//       ref={sectionRef}
//       aria-labelledby="khoj-collection-title"
//       style={{
//         width: "100%",
//         padding: "clamp(32px, 5vw, 80px) 0",
//         color: "#171715",
//         backgroundColor: "#ffffff",
//         overflow: "hidden",
//       }}
//     >
//       <div style={{ width: "100%", margin: "0 auto" }}>
//         <header
//           style={{
//             display: "flex",
//             alignItems: "flex-end",
//             justifyContent: "space-between",
//             padding: "0 clamp(12px, 2.4vw, 32px) clamp(14px, 1.8vw, 26px)",
//             marginBottom: "clamp(8px, 1vw, 14px)",
//           }}
//         >
//           <h2
//             id="khoj-collection-title"
//             style={{
//               margin: 0,
//               fontFamily: "Arial, Helvetica Neue, sans-serif",
//               fontSize: "clamp(22px, 3.1vw, 50px)",
//               lineHeight: 0.96,
//               fontWeight: 850,
//               letterSpacing: "-0.065em",
//             }}
//           >
//             БАЗОВАЯ КОЛЛЕКЦИЯ
//           </h2>
//         </header>

//         <InstantSearch
//           searchClient={searchClient as unknown as SearchClient}
//           indexName={PRODUCT_INDEX_NAME}
//         >
//           <Configure hitsPerPage={5} />
//           <ProductCards isMobile={isMobile} isVisible={isVisible} />
//         </InstantSearch>
//       </div>
//     </section>
//   )
// }


// const MOBILE_POSTER = "/poste.jpg"
// const LANDSCAPE_POSTER = "/postee.jpg"

// export default function ProductPoster() {
//   return (
//     <picture className="m-0 block w-full p-0">
//       {/* Used on landscape screens 768px and wider */}
//       <source
//         media="(min-width: 768px) and (orientation: landscape)"
//         srcSet={LANDSCAPE_POSTER}
//       />

//       {/* Used on screens narrower than 768px */}
//       <source
//         media="(max-width: 767px)"
//         srcSet={MOBILE_POSTER}
//       />

//       {/* Fallback image */}
//       <img
//         src={LANDSCAPE_POSTER}
//         alt="KHOJ clothing collection poster"
//         loading="lazy"
//         decoding="async"
//         className="m-0 block h-auto w-full rounded-none border-0 object-contain p-0"
//       />
//     </picture>
//   )
// }


// top one is perfect 

import LocalizedClientLink from "@modules/common/components/localized-client-link"

const MOBILE_POSTER = "/poste.jpg"
const LANDSCAPE_POSTER = "/postee.png"

type ProductPosterProps = {
  productHref?: string
}

export default function ProductPoster({
  productHref = "/products/winter-drop", // Replace "winter-drop" with your single product handle
}: ProductPosterProps) {
  return (
    <section
      className="relative m-0 w-full overflow-hidden bg-neutral-950 select-none"
      aria-label="Our Winter Drop"
    >
      {/* Continuous Smooth Spider-Verse Chromatic Glitch Styles */}
      <style>{`
        @keyframes smoothCyanDrift {
          0% {
            transform: translate3d(-2px, -1px, 0);
            opacity: 0.45;
          }
          25% {
            transform: translate3d(2.5px, -1.5px, 0);
            opacity: 0.68;
          }
          50% {
            transform: translate3d(-3px, 1.5px, 0);
            opacity: 0.52;
          }
          75% {
            transform: translate3d(1.5px, 2px, 0);
            opacity: 0.65;
          }
          100% {
            transform: translate3d(-2px, -1px, 0);
            opacity: 0.45;
          }
        }

        @keyframes smoothCrimsonDrift {
          0% {
            transform: translate3d(2px, 1px, 0);
            opacity: 0.45;
          }
          25% {
            transform: translate3d(-2.5px, 1.5px, 0);
            opacity: 0.65;
          }
          50% {
            transform: translate3d(3px, -1.5px, 0);
            opacity: 0.52;
          }
          75% {
            transform: translate3d(-1.5px, -2px, 0);
            opacity: 0.68;
          }
          100% {
            transform: translate3d(2px, 1px, 0);
            opacity: 0.45;
          }
        }

        @keyframes smoothCoreFloat {
          0%, 100% {
            transform: translate3d(0, 0, 0);
            clip-path: inset(0 0 0 0);
          }
          33% {
            transform: translate3d(-1.5px, 0.5px, 0);
            clip-path: inset(6% 0 12% 0);
          }
          66% {
            transform: translate3d(1.5px, -0.5px, 0);
            clip-path: inset(12% 0 6% 0);
          }
        }

        .spiderverse-glitch {
          position: relative;
          display: inline-block;
          isolation: isolate;
        }

        .spiderverse-glitch::before,
        .spiderverse-glitch::after {
          content: attr(data-text);
          position: absolute;
          inset: 0;
          pointer-events: none;
          font-family: inherit;
          font-size: inherit;
          font-weight: inherit;
          line-height: inherit;
          letter-spacing: inherit;
          text-transform: inherit;
          will-change: transform, opacity;
        }

        .spiderverse-glitch::before {
          color: #00f0ff;
          z-index: -1;
          animation: smoothCyanDrift 3.6s ease-in-out infinite;
        }

        .spiderverse-glitch::after {
          color: #ff1e56;
          z-index: -1;
          animation: smoothCrimsonDrift 3.6s ease-in-out infinite;
        }

        .spiderverse-glitch-core {
          display: inline-block;
          will-change: transform, clip-path;
          animation: smoothCoreFloat 4.8s ease-in-out infinite;
        }

        @media (prefers-reduced-motion: reduce) {
          .spiderverse-glitch::before,
          .spiderverse-glitch::after,
          .spiderverse-glitch-core {
            animation: none !important;
            opacity: 0 !important;
            clip-path: none !important;
          }
        }
      `}</style>

      <picture className="m-0 block w-full p-0">
        {/* Used on landscape screens 768px and wider */}
        <source
          media="(min-width: 768px) and (orientation: landscape)"
          srcSet={LANDSCAPE_POSTER}
        />

        {/* Used on screens narrower than 768px */}
        <source
          media="(max-width: 767px)"
          srcSet={MOBILE_POSTER}
        />

        {/* Fallback & Rendered Image */}
        <img
          src={LANDSCAPE_POSTER}
          alt="KHOJ clothing collection poster"
          loading="lazy"
          decoding="async"
          className="m-0 block w-full h-auto md:h-[620px] lg:h-[680px] rounded-none border-0 object-cover object-center p-0"
        />
      </picture>

      {/* Subtle Editorial Scrim so Beige Text & Button Pop Cleanly */}
      <div
        className="absolute inset-0 pointer-events-none bg-gradient-to-t from-black/65 via-black/30 to-black/20"
        aria-hidden="true"
      />

      {/* Overlay Content: Bottom-left on mobile, Dead-center & larger on PC */}
      <div className="absolute inset-0 z-10 content-container flex flex-col justify-end md:justify-center md:items-center pb-10 md:pb-0 px-6 md:px-10">
        <div className="max-w-3xl space-y-5 md:text-center flex flex-col items-start md:items-center">
          <h2
            data-text="Our Winter Drop"
            className="spiderverse-glitch font-serif text-3xl sm:text-4xl md:text-6xl lg:text-7xl font-bold uppercase tracking-tight text-[#F5EFE6] leading-none drop-shadow-sm"
          >
            <span className="spiderverse-glitch-core">Our Winter Drop</span>
          </h2>

          <div className="pt-1 md:pt-2">
            <LocalizedClientLink
              href={productHref}
              className="inline-flex items-center gap-3 px-8 py-3.5 md:px-10 md:py-4 rounded-full bg-[#F5EFE6] text-[#800020] font-serif text-xs md:text-sm font-bold uppercase tracking-[0.22em] shadow-lg hover:bg-white hover:-translate-y-0.5 transition-all duration-300"
            >
              <span>Shop Now</span>
              <span aria-hidden="true">→</span>
            </LocalizedClientLink>
          </div>
        </div>
      </div>
    </section>
  )
}