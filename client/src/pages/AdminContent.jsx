import { useEffect, useState } from "react";
import { fetchAllContent, updateContentSection } from "../api/content";
import Loader from "../components/Loader.jsx";
import ErrorState from "../components/ErrorState.jsx";

const sections = [
  { key: "hero", label: "Hero banner" },
  { key: "offers", label: "Special offers" },
  { key: "reviews", label: "Customer reviews" },
  { key: "faqs", label: "FAQs" },
  { key: "footer", label: "Footer" },
];

function AdminContent() {
  const [content, setContent] = useState(null);
  const [status, setStatus] = useState("loading");
  const [drafts, setDrafts] = useState({});
  const [savingKey, setSavingKey] = useState(null);
  const [feedback, setFeedback] = useState({});

  const load = () => {
    setStatus("loading");
    fetchAllContent()
      .then((data) => {
        setContent(data);
        const initialDrafts = {};
        sections.forEach((s) => {
          initialDrafts[s.key] = JSON.stringify(data[s.key] ?? {}, null, 2);
        });
        setDrafts(initialDrafts);
        setStatus("success");
      })
      .catch(() => setStatus("error"));
  };

  useEffect(load, []);

  const handleSave = async (key) => {
    setFeedback((prev) => ({ ...prev, [key]: null }));
    let parsed;
    try {
      parsed = JSON.parse(drafts[key]);
    } catch (err) {
      setFeedback((prev) => ({ ...prev, [key]: { type: "error", message: "That's not valid JSON - check for a missing comma or bracket." } }));
      return;
    }

    setSavingKey(key);
    try {
      await updateContentSection(key, parsed);
      setFeedback((prev) => ({ ...prev, [key]: { type: "success", message: "Saved. The homepage will reflect this on next load." } }));
    } catch (err) {
      setFeedback((prev) => ({ ...prev, [key]: { type: "error", message: err.message } }));
    } finally {
      setSavingKey(null);
    }
  };

  if (status === "loading") return <div className="max-w-container mx-auto px-6 pt-12"><Loader label="Loading content..." /></div>;
  if (status === "error") return <div className="max-w-container mx-auto px-6 pt-12"><ErrorState message="Couldn't load content." onRetry={load} /></div>;

  return (
    <div className="max-w-container mx-auto px-6 pt-10 pb-20">
      <div className="section-heading">
        <div>
          <span className="eyebrow">No-code content</span>
          <h1>Homepage content editor</h1>
        </div>
      </div>
      <p className="max-w-[680px] mb-8">
        Edit any section below as JSON and save - the homepage pulls this data live, so nobody needs to touch the codebase to update copy, offers, reviews or FAQs.
      </p>

      <div className="grid gap-6">
        {sections.map((section) => (
          <div className="bg-white border border-line rounded-lg p-5.5" key={section.key}>
            <h3>{section.label}</h3>
            <textarea
              className="w-full min-h-[160px] font-mono text-[0.82rem] p-3.5 rounded-sm border border-line bg-sand-50 my-3 resize-y"
              value={drafts[section.key] || ""}
              onChange={(e) => setDrafts((prev) => ({ ...prev, [section.key]: e.target.value }))}
              spellCheck={false}
            />
            {feedback[section.key] && (
              <p className={feedback[section.key].type === "error" ? "text-danger text-sm font-semibold" : "text-success font-semibold text-sm"}>
                {feedback[section.key].message}
              </p>
            )}
            <button
              className="btn btn-primary btn-small"
              disabled={savingKey === section.key}
              onClick={() => handleSave(section.key)}
            >
              {savingKey === section.key ? "Saving..." : `Save ${section.label}`}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

export default AdminContent;
