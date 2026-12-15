import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X, LogOut, BookOpen } from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { Button } from "@/components/ui/button";

function getNavLinkClass({ isActive }) {
  return isActive
    ? "rounded-md bg-slate-900 px-3 py-1.5 text-sm font-medium text-white"
    : "rounded-md px-3 py-1.5 text-sm font-medium text-slate-600 hover:bg-slate-100 hover:text-slate-900";
}

export default function Navbar() {
  const { user, isAuthorized, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const navigate = useNavigate();

  const handleSignOut = async () => {
    try {
      await logout();
      setMenuOpen(false);
      navigate("/login");
    } catch (err) {
      console.error("Sign out failed:", err);
    }
  };

  return (
    <header className="border-b bg-white">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-3 sm:px-6">
        <Link
          to={isAuthorized ? "/dashboard" : "/"}
          className="flex items-center gap-2 text-base font-semibold text-slate-900"
        >
          <BookOpen className="h-5 w-5 text-slate-700" />
          <span>Campus Workspace</span>
        </Link>

        <nav className="hidden items-center gap-2 md:flex">
          {!isAuthorized ? (
            <>
              <NavLink to="/" end className={getNavLinkClass}>
                Home
              </NavLink>
              <NavLink to="/login" className={getNavLinkClass}>
                Sign In
              </NavLink>
              <NavLink to="/register" className={getNavLinkClass}>
                Register
              </NavLink>
            </>
          ) : (
            <>
              <NavLink to="/dashboard" className={getNavLinkClass}>
                Dashboard
              </NavLink>
              <NavLink to="/notes" className={getNavLinkClass}>
                My Notes
              </NavLink>
              <span className="ml-2 border-l pl-3 text-sm text-slate-600">
                {user?.email}
              </span>
              <Button variant="outline" size="sm" onClick={handleSignOut}>
                <LogOut className="h-4 w-4" />
                Sign Out
              </Button>
            </>
          )}
        </nav>

        <button
          type="button"
          className="inline-flex items-center justify-center rounded-md border p-2 text-slate-700 hover:bg-slate-100 md:hidden"
          onClick={() => setMenuOpen((prev) => !prev)}
          aria-label="Toggle navigation menu"
        >
          {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {menuOpen && (
        <div className="border-t bg-white px-4 py-3 md:hidden">
          <div className="flex flex-col gap-2">
            {!isAuthorized ? (
              <>
                <NavLink
                  to="/"
                  end
                  className={getNavLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Home
                </NavLink>
                <NavLink
                  to="/login"
                  className={getNavLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Sign In
                </NavLink>
                <NavLink
                  to="/register"
                  className={getNavLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Register
                </NavLink>
              </>
            ) : (
              <>
                <NavLink
                  to="/dashboard"
                  className={getNavLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  Dashboard
                </NavLink>
                <NavLink
                  to="/notes"
                  className={getNavLinkClass}
                  onClick={() => setMenuOpen(false)}
                >
                  My Notes
                </NavLink>
                <div className="mt-1 border-t pt-2 text-xs text-slate-600">
                  Signed in as {user?.email}
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  className="mt-1 justify-start"
                  onClick={handleSignOut}
                >
                  <LogOut className="h-4 w-4" />
                  Sign Out
                </Button>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}
