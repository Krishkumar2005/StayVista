import { useEffect, useState } from "react";
import { fetchAllContent } from "../api/content";

function Footer() {
  const [footerData, setFooterData] = useState(null);

  useEffect(() => {
    fetchAllContent()
      .then((content) => setFooterData(content.footer))
      .catch(() => setFooterData(null));
  }, []);

  return (
    <footer className="bg-pine-900 text-sand-100 mt-16">
      <div className="max-w-container mx-auto grid grid-cols-1 md:grid-cols-[2fr_1fr_1fr] gap-8 px-6 pt-14 pb-8">
        <div>
          <h4 className="text-white font-display text-2xl mb-3">StayVista</h4>
          <p className="text-sand-100/75 text-sm">
            {footerData?.about ||
              "A curated property booking platform connecting travellers with unique stays."}
          </p>
        </div>

        <div>
          <h4 className="text-white text-base mb-3">Contact</h4>
          <p className="text-sand-100/75 text-sm">{footerData?.contactEmail || "support@stayvista.example.com"}</p>
          <p className="text-sand-100/75 text-sm">{footerData?.contactPhone || "+91 98765 43210"}</p>
        </div>

        <div>
          <h4 className="text-white text-base mb-3">Explore</h4>
          <p className="text-sand-100/75 text-sm"><a href="/properties" className="hover:text-gold-400">Browse stays</a></p>
          <p className="text-sand-100/75 text-sm"><a href="/dashboard" className="hover:text-gold-400">Business dashboard</a></p>
        </div>
      </div>
      <div className="border-t border-white/15 px-6 py-4.5 text-center">
        <p className="text-xs text-sand-100/55 m-0">© {new Date().getFullYear()} StayVista. Built for the property booking assignment.</p>
      </div>
    </footer>
  );
}

export default Footer;
