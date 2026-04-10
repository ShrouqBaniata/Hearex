import { useState, useRef, useEffect } from "react";
import { Facebook, Instagram, Linkedin, ChevronDown, Menu, X } from "lucide-react";
import { Link, useLocation, useNavigate } from "react-router-dom";

function Header() {
  const location = useLocation();
  const navigate = useNavigate();

  const [productsOpen, setProductsOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileProductsOpen, setMobileProductsOpen] = useState(false);

  const dropdownRef = useRef(null);

  const isHome = location.pathname === "/";

  // Close dropdown when clicking outside
  useEffect(() => {
    const handler = (e) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target)) {
        setProductsOpen(false);
      }
    };
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  // Close mobile menu on route change
  useEffect(() => {
    setMobileOpen(false);
    setProductsOpen(false);
    setMobileProductsOpen(false);
  }, [location.pathname]);

  const scrollToSection = (id) => {
    setMobileOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      document.getElementById(id)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const productsMenu = [
    { title: "Our Hearing Aids", sectionId: "hearing-aids" },
    { title: "Our Devices",      sectionId: "our-devices"  },
  ];

  const scrollToProduct = (sectionId) => {
    setProductsOpen(false);
    setMobileOpen(false);
    setMobileProductsOpen(false);
    if (location.pathname !== "/") {
      navigate("/");
      setTimeout(() => {
        document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
      }, 150);
    } else {
      document.getElementById(sectionId)?.scrollIntoView({ behavior: "smooth" });
    }
  };

  const navLinkClass = `px-3 py-2 font-medium transition-colors duration-200 hover:text-[#8ac642] ${
    isHome ? "text-[#383838]" : "text-[#383838]"
  }`;

  return (
    <header
      className={`${
        isHome ? "absolute" : "sticky"
      } top-0 left-0 right-0 w-full z-50 transition-all duration-300 ${
        isHome ? "bg-transparent" : "bg-white border-b border-gray-200 shadow-sm"
      }`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">

          {/* Logo */}
          <Link to="/" className="flex-shrink-0">
            <img src="/assets/images/logo.png" alt="Hearex" className="h-14" />
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center space-x-1">

            <Link to="/" className={navLinkClass}>Home</Link>

            <Link to="/about" className={navLinkClass}>About Us</Link>

            <button
              onClick={() => scrollToSection("services")}
              className={navLinkClass}
            >
              Services
            </button>

            {/* Products Dropdown */}
            <div className="relative" ref={dropdownRef}>
              <button
                onClick={() => setProductsOpen((prev) => !prev)}
                className={`${navLinkClass} flex items-center gap-1`}
              >
                Products
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${productsOpen ? "rotate-180" : ""}`}
                />
              </button>

              {productsOpen && (
                <div className="absolute top-full left-1/2 -translate-x-1/2 mt-2 w-52 bg-white rounded-xl shadow-xl border border-gray-100 py-2 z-50">
                  {productsMenu.map((item) => (
                    <button
                      key={item.sectionId}
                      onClick={() => scrollToProduct(item.sectionId)}
                      className="w-full text-left block px-4 py-2.5 text-sm text-[#383838] hover:bg-[#f0f9e4] hover:text-[#8ac642] transition-colors duration-150"
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link to="/articles" className={navLinkClass}>Articles</Link>

            <Link to="/contact" className={navLinkClass}>Contact</Link>

          </nav>

          {/* Desktop Social Icons */}
          <div className="hidden md:flex items-center space-x-1">
            <a href="#" className="p-2 text-gray-500 hover:text-[#8ac642] transition-colors">
              <Instagram className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 text-gray-500 hover:text-[#8ac642] transition-colors">
              <Facebook className="w-5 h-5" />
            </a>
            <a href="#" className="p-2 text-gray-500 hover:text-[#8ac642] transition-colors">
              <Linkedin className="w-5 h-5" />
            </a>
          </div>

          {/* Mobile Hamburger */}
          <button
            className="md:hidden p-2 rounded-lg text-[#383838] hover:bg-gray-100 transition-colors"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label="Toggle menu"
          >
            {mobileOpen ? <X size={24} /> : <Menu size={24} />}
          </button>

        </div>
      </div>

      {/* Mobile Menu */}
      {mobileOpen && (
        <div className="md:hidden bg-white border-t border-gray-100 shadow-lg">
          <nav className="max-w-7xl mx-auto px-4 py-4 flex flex-col space-y-1">

            <Link
              to="/"
              className="px-4 py-3 rounded-lg text-[#383838] font-medium hover:bg-[#f0f9e4] hover:text-[#8ac642] transition-colors"
            >
              Home
            </Link>

            <Link
              to="/about"
              className="px-4 py-3 rounded-lg text-[#383838] font-medium hover:bg-[#f0f9e4] hover:text-[#8ac642] transition-colors"
            >
              About Us
            </Link>

            <button
              onClick={() => scrollToSection("services")}
              className="text-left px-4 py-3 rounded-lg text-[#383838] font-medium hover:bg-[#f0f9e4] hover:text-[#8ac642] transition-colors"
            >
              Services
            </button>

            {/* Mobile Products Accordion */}
            <div>
              <button
                onClick={() => setMobileProductsOpen((prev) => !prev)}
                className="w-full flex items-center justify-between px-4 py-3 rounded-lg text-[#383838] font-medium hover:bg-[#f0f9e4] hover:text-[#8ac642] transition-colors"
              >
                Products
                <ChevronDown
                  size={16}
                  className={`transition-transform duration-200 ${mobileProductsOpen ? "rotate-180" : ""}`}
                />
              </button>

              {mobileProductsOpen && (
                <div className="ml-4 mt-1 flex flex-col space-y-1 border-l-2 border-[#8ac642] pl-4">
                  {productsMenu.map((item) => (
                    <button
                      key={item.sectionId}
                      onClick={() => scrollToProduct(item.sectionId)}
                      className="text-left py-2 text-sm text-[#383838] hover:text-[#8ac642] transition-colors"
                    >
                      {item.title}
                    </button>
                  ))}
                </div>
              )}
            </div>

            <Link
              to="/articles"
              className="px-4 py-3 rounded-lg text-[#383838] font-medium hover:bg-[#f0f9e4] hover:text-[#8ac642] transition-colors"
            >
              Articles
            </Link>

            <Link
              to="/contact"
              className="px-4 py-3 rounded-lg text-[#383838] font-medium hover:bg-[#f0f9e4] hover:text-[#8ac642] transition-colors"
            >
              Contact
            </Link>

            {/* Mobile Social Icons */}
            <div className="flex items-center space-x-2 px-4 pt-3 border-t border-gray-100 mt-2">
              <a href="#" className="p-2 text-gray-500 hover:text-[#8ac642] transition-colors">
                <Instagram className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 text-gray-500 hover:text-[#8ac642] transition-colors">
                <Facebook className="w-5 h-5" />
              </a>
              <a href="#" className="p-2 text-gray-500 hover:text-[#8ac642] transition-colors">
                <Linkedin className="w-5 h-5" />
              </a>
            </div>

          </nav>
        </div>
      )}
    </header>
  );
}

export default Header;