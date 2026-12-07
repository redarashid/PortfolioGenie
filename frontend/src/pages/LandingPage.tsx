import { useEffect, useState } from "react";
import { ArrowUp } from "lucide-react";
import Navbar from "../components/Landing/Navbar";
import Hero from "../components/Landing/Hero";
import ProductPreview from "../components/Landing/ProductPreview";
import { WhySection, FeaturesSection } from "../components/Landing";
import HowItWorks from "../components/Landing/HowItWorks/HowItWorks";
import Testimonial from "../components/Landing/Testimonial/Testimonial";
import CTASection from "../components/Landing/Footer/CTASection";

export default function LandingPage() {
    const [showBackToTop, setShowBackToTop] = useState(
        () => window.scrollY > 500,
    )

    useEffect(() => {
        let isVisible = window.scrollY > 500
        const handleScroll = () => {
            const shouldShow = window.scrollY > 500
            if (shouldShow !== isVisible) {
                isVisible = shouldShow
                setShowBackToTop(shouldShow)
            }
        }

        window.addEventListener("scroll", handleScroll, { passive: true })
        return () => window.removeEventListener("scroll", handleScroll)
    }, [])

    return (
        <>
            <Navbar />
            <Hero />
            <ProductPreview />
            <WhySection />
            <FeaturesSection />
            <HowItWorks />
            <Testimonial />
            <CTASection />
            <button
                type="button"
                aria-label="Back to top"
                inert={!showBackToTop}
                tabIndex={showBackToTop ? 0 : -1}
                onClick={() => {
                    const behavior = window.matchMedia(
                        "(prefers-reduced-motion: reduce)",
                    ).matches
                        ? "auto"
                        : "smooth"
                    window.scrollTo({ top: 0, behavior })
                }}
                className={`fixed right-5 bottom-5 z-40 grid size-12 place-items-center rounded-full bg-[#6753DB] text-white shadow-lg shadow-violet-950/25 transition-all duration-300 ease-out hover:-translate-y-1 hover:bg-violet-700 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#6753DB] sm:right-8 sm:bottom-8 ${
                    showBackToTop
                        ? "translate-y-0 scale-100 opacity-100"
                        : "pointer-events-none translate-y-3 scale-90 opacity-0"
                }`}
            >
                <ArrowUp className="size-5" aria-hidden="true" />
            </button>
        </>
    )
}