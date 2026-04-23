"use client";

import React from "react";
import { Settings } from "lucide-react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { Button } from "@heroui/react";
import { TranslationObject } from "@/lib/i18n";
import { cn } from "@/lib/utils";

interface AppHeaderProps {
  lang: 'en' | 'es';
  setLang: (lang: 'en' | 'es') => void;
  t: TranslationObject;
  onOpenSettings: () => void;
  activeTab?: string;        // kept for compatibility, ignored in favour of pathname
  setActiveTab?: (tab: string) => void;
}

const NAV_ITEMS = [
  { href: "/",           labelKey: "workspace"  },
  { href: "/resultados", labelKey: "resultados" },
  { href: "/logs",       labelKey: "logs"       },
  { href: "/docs",       labelKey: "docs"       },
  { href: "/api",        labelKey: "api"        },
] as const;

const AppHeader = ({ lang, setLang, t, onOpenSettings }: AppHeaderProps) => {
  const pathname = usePathname();

  const tabClass = (href: string) => {
    const isActive =
      href === "/"
        ? pathname === "/"
        : pathname.startsWith(href);

    return cn(
      "h-[72px] flex items-center text-[13px] font-extrabold uppercase tracking-[0.1em] border-b-[3px] transition-all px-0 whitespace-nowrap",
      isActive
        ? "border-primary text-slate-900"
        : "border-transparent text-slate-400 hover:text-slate-700"
    );
  };

  return (
    <header className="h-[72px] border-b border-border/50 flex items-center justify-between px-10 bg-white/80 backdrop-blur-md sticky top-0 z-50 select-none">
      <div className="flex items-center gap-10">
        {/* Logo */}
        <Link href="/" className="group flex items-center gap-4 transition-all hover:opacity-90 active:scale-95">
          <div className="relative w-11 h-11 flex items-center justify-center transition-all group-hover:rotate-[-8deg] group-hover:scale-110 duration-700 ease-out bg-primary rounded-2xl shadow-xl shadow-primary/25">
            <svg viewBox="0 0 100 100" className="w-6 h-6 overflow-visible">
              <path d="M82,45 C82,65 65,82 45,82 C25,82 12,65 12,45 C12,25 25,12 45,12 C60,12 72,20 78,32"
                fill="none" stroke="white" strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
              <path d="M78,40 C78,58 62,74 45,74 C28,74 18,58 18,40 C18,22 28,10 45,10"
                fill="none" stroke="white" strokeWidth="4" strokeLinecap="round" className="opacity-40" />
            </svg>
          </div>
          <div className="flex flex-col">
            <span className="font-black text-[22px] tracking-[-0.03em] text-slate-900 group-hover:text-primary transition-colors duration-500 leading-none">AlignX</span>
            <span className="text-[10px] font-black text-primary uppercase tracking-[0.15em] mt-1.5 opacity-80">Workbench</span>
          </div>
        </Link>

        <div className="h-10 w-px bg-slate-200/60" />

        {/* Nav — all proper routes */}
        <nav className="flex items-center gap-8">
          {NAV_ITEMS.map(({ href, labelKey }) => (
            <Link key={href} href={href} className={tabClass(href)}>
              {t.nav[labelKey as keyof typeof t.nav]}
            </Link>
          ))}
        </nav>
      </div>

      <div className="flex items-center gap-6">
        {/* Language Switcher */}
        <div className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-50 border border-slate-200 rounded-lg">
          <button
            onClick={() => setLang('es')}
            className={cn("text-[11px] font-black transition-colors px-1.5 py-0.5 rounded",
              lang === 'es' ? "text-primary bg-primary/5" : "text-slate-400 hover:text-slate-600"
            )}
          >ES</button>
          <div className="w-px h-3 bg-slate-300" />
          <button
            onClick={() => setLang('en')}
            className={cn("text-[11px] font-black transition-colors px-1.5 py-0.5 rounded",
              lang === 'en' ? "text-primary bg-primary/5" : "text-slate-400 hover:text-slate-600"
            )}
          >EN</button>
        </div>

        <Button
          isIconOnly
          variant="light"
          onPress={onOpenSettings}
          className="text-slate-400 hover:text-slate-900 border border-transparent hover:border-slate-200 hover:bg-white rounded-lg transition-all"
        >
          <Settings className="w-4 h-4" />
        </Button>
      </div>
    </header>
  );
};

export default AppHeader;
