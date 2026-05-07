"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { href: "/", label: "首页", icon: HomeIcon },
  { href: "/history", label: "历史", icon: HistoryIcon },
  { href: "/report", label: "周报", icon: ChartIcon },
];

export default function NavBar() {
  const pathname = usePathname();

  return (
    <>
      {/* Desktop top bar */}
      <nav className="hidden sm:flex fixed top-0 inset-x-0 z-50 h-12 items-center justify-between px-6
                      backdrop-blur bg-white/70 border-b border-gray-100">
        <Link href="/" className="text-sm font-semibold text-gray-800">
          EchoMind
        </Link>
        <div className="flex items-center gap-1">
          {navItems.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                  active
                    ? "bg-indigo-50 text-indigo-600 font-medium"
                    : "text-gray-500 hover:text-gray-700 hover:bg-gray-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>

      {/* Mobile bottom bar */}
      <nav className="sm:hidden fixed bottom-0 inset-x-0 z-50 h-14
                      backdrop-blur bg-white/85 border-t border-gray-100
                      pb-[env(safe-area-inset-bottom)] flex items-center justify-around">
        {navItems.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex flex-col items-center gap-0.5 py-1 px-4 transition-colors ${
                active ? "text-indigo-600" : "text-gray-400"
              }`}
            >
              <item.icon active={active} />
              <span className="text-[10px] font-medium">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </>
  );
}

function HomeIcon({ active }: { active: boolean }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M3 12l2-2m0 0l7-7 7 7m-9 2v8m4-8v8" />
    </svg>
  );
}

function HistoryIcon({ active }: { active: boolean }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
    </svg>
  );
}

function ChartIcon({ active }: { active: boolean }) {
  return (
    <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={active ? 2 : 1.5}>
      <path strokeLinecap="round" strokeLinejoin="round"
        d="M3 3v18h18M7 16l4-8 4 4 4-6" />
    </svg>
  );
}
