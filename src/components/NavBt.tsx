"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";

export const NavButton = ({ name, route }: { name: string; route: string }) => {
  const routerPath = usePathname();
  return (
    <Link
      href={route}
      className={`
        p-2 rounded-lg font-semibold shadow text-center transition-all duration-200
        ${
          routerPath === route
            ? "bg-blue-600 text-white hover:bg-blue-700 focus:ring-blue-400"
            : "bg-slate-100 text-slate-800 hover:bg-slate-200 focus:ring-slate-400"
        }
        focus:outline-none focus:ring-2
      `}
    >
      {name}
    </Link>
  );
};
