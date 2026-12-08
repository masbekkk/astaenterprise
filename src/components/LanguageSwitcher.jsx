import React from "react";
import { motion } from "framer-motion";
import { useLocation, useNavigate } from "react-router-dom";
import { useApp } from "@/context/AppContext";

export default function LanguageSwitcher({ className = "" }) {
  const { lang, setLang } = useApp();
  const location = useLocation();
  const navigate = useNavigate();

  const options = [
    { code: "id", label: "ID" },
    { code: "en", label: "EN" },
  ];

  const languageUrl = targetLang => `${targetLang === 'en' ? '/en/' : '/'}${location.search || ''}${location.hash || ''}`;

  return (
    <div
      data-testid="language-switcher"
      className={`relative inline-flex items-center p-1 rounded-lg bg-white/95 border border-zinc-200/90 shadow-sm shadow-brand-900/[0.04] backdrop-blur-sm select-none ${className}`}
      role="group"
      aria-label="Pilih Bahasa / Select Language"
    >
      {options.map((opt) => {
        const isActive = lang === opt.code;
        return (
          <a
            key={opt.code}
            href={languageUrl(opt.code)}
            hrefLang={opt.code}
            lang={opt.code}
            onClick={event => {
              if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
              event.preventDefault();
              setLang(opt.code);
              navigate(languageUrl(opt.code));
            }}
            aria-current={isActive ? 'page' : undefined}
            className={`relative min-h-[36px] min-w-[38px] px-3.5 py-1.5 text-xs font-bold transition-colors duration-200 rounded-lg z-10 flex items-center justify-center ${
              isActive ? "text-white" : "text-zinc-700 hover:text-zinc-950"
            }`}
          >
            {isActive && (
              <motion.div
                layoutId="activeLangPill"
                className="absolute inset-0 rounded-lg bg-primary -z-10"
                transition={{ type: "spring", stiffness: 450, damping: 32 }}
              />
            )}
            <span className="relative">{opt.label}</span>
          </a>
        );
      })}
    </div>
  );
}
