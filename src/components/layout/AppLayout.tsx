import { NavLink, Outlet, ScrollRestoration, useLocation } from "react-router-dom";
import { History, House } from "lucide-react";
import { ThemeToggle } from "./ThemeToggle";
import styles from "./AppLayout.module.scss";

const navigationItems = [
  { to: "/", label: "Главная", icon: House },
  { to: "/history", label: "История", icon: History },
];

export function AppLayout() {
  const { pathname } = useLocation();
  const isQuiz = pathname === "/quiz";
  
  return (
    <div className={styles.layout}>
      <header className={styles.header}>
        <span className={styles.logo}>Frontend Trainer</span>
        <ThemeToggle />
      </header>

      <main className={styles.main} data-immersive={isQuiz || undefined}>
        <Outlet />
      </main>

      {!isQuiz && (
      <nav className={styles.navigation} aria-label="Основная навигация">
        {navigationItems.map(({ to, label, icon: Icon }) => (
          <NavLink key={to} to={to} className={styles.navLink}>
            <Icon size={20} aria-hidden="true" />
            <span>{label}</span>
          </NavLink>
        ))}
      </nav>
      )}
      <ScrollRestoration />
    </div>
  );
}
