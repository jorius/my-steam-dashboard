import { NavLink, Link } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { useUserStore } from "../stores/user-store";

const navItems = [
  { to: "/", key: "nav.library" },
  { to: "/family", key: "nav.family" },
  { to: "/favorites", key: "nav.favorites" },
];

export function NavBar() {
  const { t, i18n } = useTranslation();
  const { theme, toggleTheme } = useUserStore();

  const toggleLanguage = () => {
    const next = i18n.language === "en" ? "es" : "en";
    i18n.changeLanguage(next);
    useUserStore.getState().setLanguage(next as "en" | "es");
  };

  return (
    <nav className="flex items-center justify-between px-6 py-3 border-b border-nothing-border-muted bg-nothing-bg">
      <div className="flex items-center gap-8">
        <Link to="/" className="font-heading text-base font-bold tracking-[3px] text-nothing-text-primary uppercase">
          STEAM.DASH
        </Link>
        <div className="flex gap-6">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === "/"}
              className={({ isActive }) =>
                `font-mono text-xs uppercase tracking-[2px] pb-0.5 transition-colors ${
                  isActive
                    ? "text-nothing-text-primary border-b border-nothing-text-primary"
                    : "text-nothing-text-muted hover:text-nothing-text-secondary"
                }`
              }
            >
              {t(item.key)}
            </NavLink>
          ))}
        </div>
      </div>
      <div className="flex items-center gap-4">
        <button
          onClick={toggleLanguage}
          className="font-mono text-xs text-nothing-text-muted hover:text-nothing-text-primary uppercase tracking-wider transition-colors"
          aria-label="Toggle language"
        >
          {i18n.language === "en" ? "ES" : "EN"}
        </button>
        <button
          onClick={toggleTheme}
          className="text-base transition-opacity hover:opacity-80"
          aria-label="Toggle theme"
        >
          {theme === "dark" ? "\u2600\uFE0F" : "\uD83C\uDF19"}
        </button>
        <Link
          to="/settings"
          className="w-7 h-7 flex items-center justify-center border border-nothing-border-default text-nothing-text-muted hover:text-nothing-text-primary text-sm transition-colors"
          aria-label="Settings"
        >
          &#x2699;
        </Link>
      </div>
    </nav>
  );
}
