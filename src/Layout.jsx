import {
  Outlet,
  useLocation,
  useMatches,
  useNavigation,
} from "react-router-dom";

import Navbar from "./components/Navbar";
import ScrollToTop from "./components/ScrollToTop";
import Footer from "./components/Footer";
import Seo from "./components/Seo";
import ContactPopup from "./components/ContactPopup";

// Pages that show the small "Get a Free Quote" popup.
// Add or remove a page here.
const CONTACT_POPUP_PAGES = [
  "/structural-engineering",
  "/land-planning",
  "/geotechnical-engineering",
  "/material-testing",
  "/stormwater-management-drainage-engineering",
  "/tenant-fit-outs",
];

// Phone number for the "Call Us" button in the popup
const CONTACT_PHONE = "(919) 703-0222";

export default function Layout() {
  const matches = useMatches();
  const { pathname } = useLocation();
  const navigation = useNavigation();
  const isNavigating = navigation.state !== "idle";

  const seo = [...matches].reverse().find((m) => m.handle?.seo)?.handle.seo;

  // Ignore a trailing slash, e.g. "/land-planning/"
  const cleanPath = pathname.replace(/\/+$/, "") || "/";
  const showContactPopup = CONTACT_POPUP_PAGES.includes(cleanPath);

  return (
    <>
      {seo && <Seo {...seo} path={pathname} />}

      {/* Top progress bar: appears the moment a link is clicked */}
      <div
        className={`fixed top-0 left-0 z-[9999] h-1 w-full bg-yellow-500 origin-left transition-all duration-300 ${
          isNavigating
            ? "opacity-100 scale-x-100 animate-pulse"
            : "opacity-0 scale-x-0"
        }`}
      />

      <Navbar />
      <ScrollToTop />
      <Outlet />
      <Footer />

      {/* key={cleanPath}: the popup appears again on each of these pages */}
      {showContactPopup && (
        <ContactPopup
          key={cleanPath}
          title="Talk to an Engineer"
          phone={CONTACT_PHONE}
        />
      )}
    </>
  );
}