import { useState } from "react";

function FAQSection({ faqs }) {
  const [openIndex, setOpenIndex] = useState(0);

  if (!faqs || faqs.length === 0) return null;

  return (
    <section className="py-14 md:py-18">
      <div className="max-w-container mx-auto px-6">
        <div className="section-heading">
          <div>
            <span className="eyebrow">Good to know</span>
            <h2>Frequently asked questions</h2>
          </div>
        </div>
        <div className="max-w-[760px]">
          {faqs.map((faq, index) => {
            const isOpen = openIndex === index;
            return (
              <div className="border-b border-line" key={faq.question}>
                <button
                  className="w-full bg-transparent border-none py-4.5 flex justify-between items-center font-semibold text-base text-pine-900 text-left"
                  onClick={() => setOpenIndex(isOpen ? -1 : index)}
                  aria-expanded={isOpen}
                >
                  {faq.question}
                  <span className="text-gold-500 text-xl ml-3">{isOpen ? "−" : "+"}</span>
                </button>
                {isOpen && <p className="pb-4.5 m-0">{faq.answer}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export default FAQSection;
