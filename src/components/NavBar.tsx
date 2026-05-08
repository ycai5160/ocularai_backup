'use client';

import { useEffect, useState, useCallback, useRef } from 'react';
import { useSmoothScroll } from './SmoothScrollProvider';

const sections = [
  { id: 'Hero', label: 'Home' },
  { id: 'Description', label: 'About' },
  { id: 'ProductHighlights', label: 'Features' },
  { id: 'OcularFeatures', label: 'OcularAI' },
  { id: 'Tokenomics', label: 'Tokenomics' },
  { id: 'Roadmap', label: 'Roadmap' },
  { id: 'FAQ', label: 'FAQ' }
] as const;

type SectionId = typeof sections[number]['id'];

export default function NavBar() {
  const [activeSection, setActiveSection] = useState<SectionId>('Hero');
  const [menuOpen, setMenuOpen] = useState(false);
  const observerRef = useRef<IntersectionObserver | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const { scrollTo, lenis } = useSmoothScroll();

  const updateActiveSection = useCallback((sectionId: SectionId) => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setActiveSection(sectionId), 50);
  }, []);

  useEffect(() => {
    const visibleSections = new Map<string, number>();

    observerRef.current = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          const sectionId = entry.target.id as SectionId;
          if (entry.isIntersecting) {
            visibleSections.set(sectionId, entry.intersectionRatio);
          } else {
            visibleSections.delete(sectionId);
          }
        });

        if (visibleSections.size > 0) {
          let mostVisible = '';
          let highestRatio = 0;
          visibleSections.forEach((ratio, sectionId) => {
            if (ratio > highestRatio) {
              highestRatio = ratio;
              mostVisible = sectionId;
            }
          });
          if (mostVisible) updateActiveSection(mostVisible as SectionId);
        }
      },
      { threshold: [0.1, 0.3, 0.5, 0.7, 0.9], rootMargin: '-10% 0px -10% 0px' }
    );

    sections.forEach(({ id }) => {
      const element = document.getElementById(id);
      if (element) observerRef.current?.observe(element);
    });

    return () => {
      observerRef.current?.disconnect();
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [updateActiveSection]);

  const scrollToSection = useCallback((id: SectionId) => {
    const element = document.getElementById(id);
    if (element) {
      const offset = 80;
      const elementPosition = element.getBoundingClientRect().top;
      const offsetPosition = elementPosition + window.pageYOffset - offset;
      scrollTo(offsetPosition, {
        duration: 1.5,
        easing: (t: number) => t < 0.5 ? 4 * t * t * t : (t - 1) * (2 * t - 2) * (2 * t - 2) + 1,
      });
    }
  }, [scrollTo]);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, []);

  useEffect(() => {
    if (menuOpen) {
      lenis?.stop();
    } else {
      lenis?.start();
    }
  }, [menuOpen, lenis]);

  return (
    <>
      {/* Desktop: right-side dot nav */}
      <nav className="fixed right-12 top-1/2 -translate-y-1/2 z-[100] hidden lg:block pointer-events-none">
        <div className="relative pointer-events-auto">
          <div className="flex flex-col items-end gap-8">
            {sections.map(({ id, label }) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  onClick={() => scrollToSection(id)}
                  className={`group relative flex items-center transition-all duration-300 cursor-pointer ${
                    isActive ? 'text-sky-300' : 'text-gray-500 hover:text-gray-300'
                  }`}
                  aria-current={isActive ? 'page' : undefined}
                  data-cursor-style="nav-button"
                >
                  <div className={`absolute -right-2 top-1/2 -translate-y-1/2 w-32 h-8 border border-sky-300/30 transition-all duration-300 ${
                    isActive ? 'opacity-100 scale-100' : 'opacity-0 scale-95'
                  }`}>
                    <div className="absolute -right-1 -top-1 w-2 h-2 border-t border-r border-sky-300" />
                    <div className="absolute -right-1 -bottom-1 w-2 h-2 border-b border-r border-sky-300" />
                    <div className="absolute -left-1 -top-1 w-2 h-2 border-t border-l border-sky-300" />
                    <div className="absolute -left-1 -bottom-1 w-2 h-2 border-b border-l border-sky-300" />
                  </div>
                  <span className={`text-sm font-mono uppercase tracking-tight transition-all duration-300 ${
                    isActive
                      ? 'opacity-100 translate-x-0'
                      : 'opacity-0 -translate-x-4 group-hover:opacity-100 group-hover:translate-x-0'
                  }`}>
                    {label}
                  </span>
                  <div className={`ml-4 w-2 h-2 transition-all duration-300 ${
                    isActive ? 'bg-sky-300 scale-150' : 'bg-gray-500 group-hover:bg-gray-300'
                  }`} />
                </button>
              );
            })}
          </div>
        </div>
      </nav>

      {/* Mobile/tablet: hamburger trigger */}
      <button
        className="fixed bottom-10 right-10 z-[110] lg:hidden w-10 h-10 flex flex-col items-center justify-center gap-1.5 border border-sky-300/40 bg-gray-950/80 backdrop-blur-md text-sky-300 hover:border-sky-300 transition-colors"
        onClick={() => setMenuOpen(true)}
        aria-label="Open navigation"
      >
        <span className="block w-5 h-px bg-current" />
        <span className="block w-3.5 h-px bg-current" />
        <span className="block w-5 h-px bg-current" />
      </button>

      {/* Mobile menu overlay */}
      {menuOpen && (
        <div className="fixed inset-0 z-[200] bg-gray-950/97 backdrop-blur-xl flex flex-col items-center justify-center lg:hidden">
          {/* HUD corner accents */}
          <div className="absolute top-6 left-6 w-7 h-7 border-t-2 border-l-2 border-sky-300/40 pointer-events-none" />
          <div className="absolute top-6 right-6 w-7 h-7 border-t-2 border-r-2 border-sky-300/40 pointer-events-none" />
          <div className="absolute bottom-6 left-6 w-7 h-7 border-b-2 border-l-2 border-sky-300/40 pointer-events-none" />
          <div className="absolute bottom-6 right-6 w-7 h-7 border-b-2 border-r-2 border-sky-300/40 pointer-events-none" />

          {/* Close button */}
          <button
            onClick={() => setMenuOpen(false)}
            className="absolute top-8 right-8 w-10 h-10 flex items-center justify-center border border-gray-700 text-gray-400 hover:border-sky-300 hover:text-sky-300 transition-colors font-mono text-sm"
            aria-label="Close navigation"
          >
            ✕
          </button>

          {/* Nav items */}
          <nav className="flex flex-col items-center gap-7">
            {sections.map(({ id, label }, i) => {
              const isActive = activeSection === id;
              return (
                <button
                  key={id}
                  onClick={() => { scrollToSection(id); setMenuOpen(false); }}
                  className={`group flex items-center gap-5 transition-all duration-300 ${
                    isActive ? 'text-sky-300' : 'text-gray-500 hover:text-gray-200'
                  }`}
                >
                  <span className="text-xs font-mono text-gray-700 tabular-nums">
                    0{i + 1}
                  </span>
                  <span className="text-2xl sm:text-3xl font-semibold tracking-tighter uppercase">
                    {label}
                  </span>
                  <div className={`w-1.5 h-1.5 shrink-0 transition-all duration-300 ${
                    isActive ? 'bg-sky-300 scale-150' : 'bg-gray-700 group-hover:bg-gray-400'
                  }`} />
                </button>
              );
            })}
          </nav>
        </div>
      )}
    </>
  );
}
