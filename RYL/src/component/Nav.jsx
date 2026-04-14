import { Link, useLocation, useNavigate } from "react-router-dom";
import { useEffect, useRef } from "react";
import { useAuth } from "../context/AuthContext";
import gsap from "gsap";
import "../styles/Nav.css";

function Nav() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isAdminLoggedIn } = useAuth();
  const navRef = useRef(null);
  const indicatorRef = useRef(null);
  const itemsRef = useRef({});

  // Map routes to nav items
  const navItems = [
    { label: "Home", path: "/" },
    { label: "Bikes", path: "/bikes" },
    { label: "Booking", path: "/booking" },
    { label: "Profile", path: "/profile" }
  ];

  const adminActivePaths = [
    "/admin/dashboard",
    "/admin/bookings",
    "/admin/add-bike",
    "/admin/bike-stock"
  ];

  // Get active item based on current path
  const getActiveItem = () => {
    const currentPath = location.pathname;
    const activeItem = navItems.find(item => {
      if (item.path === "/") {
        return currentPath === "/";
      }
      if (item.label === "Profile" && isAdminLoggedIn) {
        return adminActivePaths.some(path => currentPath.startsWith(path)) || currentPath.startsWith(item.path);
      }
      return currentPath.startsWith(item.path);
    });
    return activeItem ? activeItem.label : "Home";
  };

  const active = getActiveItem();

  useEffect(() => {
    const nav = navRef.current;
    const indicator = indicatorRef.current;
    const target = itemsRef.current[active];

    if (!nav || !indicator || !target) return;

    const navRect = nav.getBoundingClientRect();
    const itemRect = target.getBoundingClientRect();

    const x = itemRect.left - navRect.left;
    const width = itemRect.width;

    gsap.to(indicator, {
      x,
      width,
      duration: 0.65,
      ease: "elastic.out(0.8, 0.7)"
    });
  }, [active]);

  return (
    <>
      <div className="nav-wrap">
        <div className="nav-blur"></div>

        <div className="nav" ref={navRef}>
          <div className="nav-indicator" ref={indicatorRef}></div>

          {navItems.map(item => (
            <Link
              key={item.label}
              to={item.path}
              ref={el => (itemsRef.current[item.label] = el)}
              className={`nav-item ${active === item.label ? "active" : ""}`}
              onClick={e => {
                if (item.label === "Profile" && isAdminLoggedIn) {
                  e.preventDefault();
                  navigate('/admin/dashboard');
                }
              }}
              onMouseEnter={e =>
                gsap.to(e.currentTarget, {
                  y: -2,
                  duration: 0.3,
                  ease: "power2.out"
                })
              }
              onMouseLeave={e =>
                gsap.to(e.currentTarget, {
                  y: 0,
                  duration: 0.25,
                  ease: "power2.out"
                })
              }
            >
              {item.label}
            </Link>
          ))}
        </div>
      </div>
    </>
  );
}

export default Nav;