import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const [menuOpen, setMenuOpen] = useState(false);

  const role = localStorage.getItem("role");

  // Close mobile menu whenever the route changes
  useEffect(() => {
    setMenuOpen(false);
  }, [location.pathname]);

  // Logout functionality
  const logout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("role");

    setMenuOpen(false);
    navigate("/");
  };

  // Navigation link styling
  const navLinkClass = ({ isActive }) =>
    `block px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
      isActive
        ? "bg-indigo-50 text-indigo-700"
        : "text-slate-600 hover:bg-slate-100 hover:text-indigo-700"
    }`;

  const navLinks = (
    <>
      <NavLink to="/dashboard" className={navLinkClass}>
        Dashboard
      </NavLink>

      <NavLink to="/jobs" className={navLinkClass}>
        Find Jobs
      </NavLink>

      <NavLink to="/applications" className={navLinkClass}>
        Applications
      </NavLink>

      <NavLink to="/upload-resume" className={navLinkClass}>
        My Resume
      </NavLink>

      {role === "recruiter" && (
        <NavLink to="/recruiter-dashboard" className={navLinkClass}>
          Recruiter
        </NavLink>
      )}
    </>
  );

  return (
    <header className="sticky top-0 z-50 w-full border-b border-slate-200 bg-white/95 backdrop-blur-md">
      <nav className="mx-auto max-w-7xl px-5 sm:px-8">
        <div className="flex h-20 items-center justify-between">
          {/* Logo */}
          <Link to="/dashboard" className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-indigo-600 text-lg font-bold text-white shadow-md shadow-indigo-200">
              JP
            </div>

            <div>
              <h1 className="text-xl font-bold tracking-tight text-slate-900">
                JobPortal
                <span className="text-indigo-600">.</span>
              </h1>

              <p className="hidden text-xs font-medium text-slate-500 sm:block">
                Build your career
              </p>
            </div>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden items-center gap-2 lg:flex">{navLinks}</div>

          {/* Desktop Logout */}
          <div className="hidden lg:block">
            <button
              onClick={logout}
              className="rounded-lg bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:bg-indigo-700"
            >
              Logout
            </button>
          </div>

          {/* Mobile Menu Button */}
          <button
            type="button"
            onClick={() => setMenuOpen(!menuOpen)}
            aria-label={
              menuOpen ? "Close navigation menu" : "Open navigation menu"
            }
            aria-expanded={menuOpen}
            className="flex h-10 w-10 items-center justify-center rounded-lg border border-slate-200 text-slate-700 transition hover:bg-slate-100 lg:hidden"
          >
            {menuOpen ? (
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M6 18L18 6M6 6l12 12"
                />
              </svg>
            ) : (
              <svg
                className="h-6 w-6"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth="2"
                  d="M4 6h16M4 12h16M4 18h16"
                />
              </svg>
            )}
          </button>
        </div>

        {/* Mobile Navigation */}
        {menuOpen && (
          <div className="border-t border-slate-200 py-4 lg:hidden">
            <div className="flex flex-col gap-2">
              {navLinks}

              <button
                onClick={logout}
                className="mt-2 w-full rounded-lg bg-slate-900 px-4 py-3 text-left text-sm font-semibold text-white transition hover:bg-indigo-700"
              >
                Logout
              </button>
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}

export default Navbar;
