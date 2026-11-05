
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const navItems = [
  { name: "财务工作台", href: "/", icon: "◫" },
  { name: "财务档案", href: "/profile", icon: "▤" },
  { name: "收支记录", href: "/records", icon: "↕" },
  { name: "储蓄目标", href: "/goals", icon: "◎" },
  { name: "AI 助手", href: "/assistant", icon: "✦" },
];

export default function Sidebar() {
  const pathname = usePathname();

  return (
    <aside className="flex min-h-screen w-64 shrink-0 flex-col border-r border-[#E9ECF2] bg-white">
      <div className="flex h-20 items-center gap-3 border-b border-[#E9ECF2] px-6">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#3157D5] text-lg font-bold text-white">
          C
        </div>

        <div>
          <p className="font-bold tracking-tight text-[#172033]">
            Campus Finance
          </p>
          <p className="mt-0.5 text-xs text-[#9AA3B2]">
            智能财务规划助手
          </p>
        </div>
      </div>

      <nav className="flex-1 space-y-2 px-4 py-6">
        <p className="mb-4 px-3 text-xs font-semibold tracking-wider text-[#A0A8B5]">
          MENU
        </p>

        {navItems.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className={`flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium transition ${
                active
                  ? "bg-blue-50 text-[#3157D5]"
                  : "text-[#778196] hover:bg-gray-50 hover:text-[#172033]"
              }`}
            >
              <span className="flex h-6 w-6 items-center justify-center text-lg">
                {item.icon}
              </span>
              {item.name}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-[#E9ECF2] p-4">
        <div className="flex items-center gap-3 rounded-xl bg-[#F7F8FA] p-3">
          <div className="flex h-9 w-9 items-center justify-center rounded-full bg-blue-100 text-sm font-semibold text-[#3157D5]">
            U
          </div>

          <div>
            <p className="text-sm font-semibold text-[#172033]">
              我的账户
            </p>
            <p className="text-xs text-[#9AA3B2]">
              个人财务空间
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
}
