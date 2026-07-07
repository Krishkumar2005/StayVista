import { useState } from "react";
import { Link, NavLink } from "react-router-dom";

const links = [
  { to: "/", label: "Home" },
  { to: "/properties", label: "Stays" },
  { to: "/dashboard", label: "Dashboard" },
  { to: "/admin/content", label: "Admin" },
];

function Navbar() {
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 bg-sand-50 border-b border-line">
      <div className="max-w-container mx-auto px-6 h-[72px] flex items-center justify-between relative">
        <Link to="/" className="flex items-center gap-2.5 font-display font-semibold text-xl text-pine-900" onClick={() => setOpen(false)}>
          <span className="w-[34px] h-[34px] rounded-lg bg-pine-900 text-gold-400 flex items-center justify-center font-mono text-xs">
            SV
          </span>
          StayVista
        </Link>

        <nav className={`gap-2 ${open ? "flex" : "hidden"} md:flex flex-col md:flex-row absolute md:static top-[72px] left-0 right-0 md:top-auto bg-sand-50 md:bg-transparent border-b md:border-0 border-line px-6 md:px-0 pb-5 md:pb-0`}>
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.to === "/"}
              onClick={() => setOpen(false)}
              className={({ isActive }) =>
                `px-3.5 py-2 rounded-full font-medium text-sm transition ${
                  isActive ? "bg-pine-900 text-white" : "text-ink-600 hover:bg-sand-100 hover:text-pine-900"
                }`
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <button
          className="md:hidden flex flex-col gap-1 p-2 bg-transparent border-none"
          onClick={() => setOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
          aria-expanded={open}
        >
          <span className="w-[22px] h-0.5 bg-pine-900" />
          <span className="w-[22px] h-0.5 bg-pine-900" />
          <span className="w-[22px] h-0.5 bg-pine-900" />
        </button>
      </div>
    </header>
  );
}

export default Navbar;
