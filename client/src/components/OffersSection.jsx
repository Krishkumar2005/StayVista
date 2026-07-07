function OffersSection({ offers }) {
  if (!offers || offers.length === 0) return null;

  return (
    <section className="py-14 md:py-18 bg-pine-900">
      <div className="max-w-container mx-auto px-6">
        <div className="section-heading">
          <div>
            <span className="eyebrow text-gold-400">Limited time</span>
            <h2 className="text-white">Special offers</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {offers.map((offer) => (
            <div className="bg-white/[0.06] border border-white/15 rounded-lg p-6" key={offer.code}>
              <div className="inline-block font-mono bg-gold-500 text-pine-900 px-2.5 py-1 rounded text-xs font-bold mb-3 tracking-wide">
                {offer.code}
              </div>
              <h3 className="text-white text-lg">{offer.title}</h3>
              <p className="text-sand-100/75">{offer.description}</p>
              {offer.validTill && (
                <p className="text-xs text-sand-100/50 m-0">
                  Valid till {new Date(offer.validTill).toLocaleDateString("en-IN")}
                </p>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default OffersSection;
