function ReviewsSection({ reviews }) {
  if (!reviews || reviews.length === 0) return null;

  return (
    <section className="py-14 md:py-18">
      <div className="max-w-container mx-auto px-6">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Guest stories</span>
            <h2>What travellers are saying</h2>
          </div>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {reviews.map((review) => (
            <div className="bg-white border border-line rounded-lg p-6" key={review.name}>
              <div className="text-gold-500 text-base mb-2.5" aria-label={`${review.rating} out of 5 stars`}>
                {"★".repeat(review.rating)}
                <span className="text-line">{"★".repeat(5 - review.rating)}</span>
              </div>
              <p className="italic text-ink-900">"{review.comment}"</p>
              <div className="flex items-center gap-2.5 font-semibold text-sm text-pine-900">
                {review.avatar && <img src={review.avatar} alt="" className="w-8 h-8 rounded-full object-cover" />}
                <span>{review.name}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default ReviewsSection;
