import { useEffect, useRef, useState } from "react";
import { FaPaperPlane, FaRobot, FaTimes } from "react-icons/fa";
import { products } from "./BlogData/BlogData";
import { isCatalogVerified } from "../storeStatus";

const catalog = products.map(
  ({ name, category, material, price, description, features }) => ({
    name,
    category,
    material,
    price: isCatalogVerified ? price : null,
    description,
    features,
  }),
);

const suggestedQuestions = [
  "Belan ke options batao",
  "Chakla ke bare mein batao",
  "Kaunsa product daily use ke liye hai?",
];

export default function AiShoppingAssistant() {
  const [isOpen, setIsOpen] = useState(false);
  const [hasConsent, setHasConsent] = useState(false);
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const messageListRef = useRef(null);

  useEffect(() => {
    if (messageListRef.current) {
      messageListRef.current.scrollTop = messageListRef.current.scrollHeight;
    }
  }, [messages, loading]);

  const sendMessage = async (event) => {
    event.preventDefault();
    const text = draft.trim();
    if (!text || loading || !hasConsent) return;

    const previousMessages = messages.slice(-8);
    setMessages((current) => [...current, { role: "user", text }]);
    setDraft("");
    setError("");
    setLoading(true);

    try {
      const response = await fetch("/.netlify/functions/ag-assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: text,
          history: previousMessages,
          products: catalog,
        }),
      });
      const contentType = response.headers.get("content-type") || "";
      if (!contentType.includes("application/json")) {
        console.error("The configured AI function returned a non-JSON response.");
        throw new Error("AI helper abhi available nahi hai. Baad mein try karein.");
      }
      const result = await response.json();

      if (!response.ok) {
        if (response.status === 429) {
          throw new Error("AI helper busy hai. Thodi der baad try karein.");
        }
        throw new Error(
          response.status >= 500
            ? "AI helper abhi available nahi hai. Baad mein try karein."
            : result.error || "AI assistant request failed.",
        );
      }
      if (typeof result.reply !== "string" || !result.reply.trim()) {
        throw new Error("AI helper jawab nahi de paya. Dobara try karein.");
      }

      setMessages((current) => [
        ...current,
        { role: "assistant", text: result.reply },
      ]);
    } catch (requestError) {
      if (
        requestError instanceof TypeError ||
        requestError instanceof SyntaxError
      ) {
        console.error("The AI helper request failed.", requestError);
      }
      setError(
        requestError instanceof Error &&
        !(requestError instanceof TypeError) &&
        !(requestError instanceof SyntaxError)
          ? requestError.message
          : "AI helper abhi available nahi hai. Baad mein try karein.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed bottom-4 right-4 z-70 flex flex-col items-end gap-3">
      {isOpen && (
        <section
          role="dialog"
          aria-label="AG Traders AI shopping assistant"
          className="flex h-[min(70vh,34rem)] w-[calc(100vw-2rem)] max-w-sm flex-col overflow-hidden rounded-3xl border border-orange-100 bg-white shadow-2xl"
        >
          <header className="flex items-center justify-between bg-[#241712] px-4 py-3 text-white">
            <div className="flex items-center gap-2">
              <FaRobot className="text-orange-300" aria-hidden="true" />
              <div>
                <h2 className="text-sm font-black">AG Traders AI Helper</h2>
                <p className="text-[10px] text-orange-100/70">
                  Product questions and recommendations
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              aria-label="Close AI helper"
              className="rounded-full p-2 text-white/80 transition hover:bg-white/10 hover:text-white"
            >
              <FaTimes />
            </button>
          </header>

          {!hasConsent ? (
            <div className="flex flex-1 flex-col justify-center gap-4 p-5">
              <p className="text-sm leading-relaxed text-gray-700">
                This assistant sends your questions, chat history and the shop
                catalogue to Google Gemini. AI replies can be inaccurate;
                confirm product details with the shop. Do not share personal,
                login, address, or payment details.
              </p>
              <button
                type="button"
                onClick={() => setHasConsent(true)}
                className="rounded-xl bg-orange-500 px-4 py-3 text-sm font-bold text-white transition hover:bg-orange-600"
              >
                Continue to AI helper
              </button>
            </div>
          ) : (
            <>
              <div
                ref={messageListRef}
                role="log"
                aria-live="polite"
                className="flex-1 space-y-3 overflow-y-auto bg-orange-50/50 p-4"
              >
                {messages.length === 0 && (
                  <>
                    <p className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white p-3 text-sm leading-relaxed text-gray-700 shadow-sm">
                      Namaste! Wooden products ke baare mein poochhein. Product
                      prices aur stock confirm hone tak unki jankari shop se
                      verify karein.
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {suggestedQuestions.map((question) => (
                        <button
                          key={question}
                          type="button"
                          onClick={() => setDraft(question)}
                          className="rounded-full border border-orange-200 bg-white px-3 py-2 text-left text-xs font-semibold text-orange-800 transition hover:bg-orange-100"
                        >
                          {question}
                        </button>
                      ))}
                    </div>
                  </>
                )}
                {messages.map((message, index) => (
                  <p
                    key={`${message.role}-${index}`}
                    className={`max-w-[90%] whitespace-pre-wrap rounded-2xl p-3 text-sm leading-relaxed ${
                      message.role === "user"
                        ? "ml-auto rounded-tr-sm bg-orange-500 text-white"
                        : "rounded-tl-sm bg-white text-gray-700 shadow-sm"
                    }`}
                  >
                    {message.text}
                  </p>
                ))}
                {loading && (
                  <p className="max-w-[90%] rounded-2xl rounded-tl-sm bg-white p-3 text-sm text-gray-500 shadow-sm">
                    Checking the catalogue...
                  </p>
                )}
              </div>
              <form onSubmit={sendMessage} className="border-t border-gray-100 p-3">
                {error && (
                  <p role="alert" className="mb-2 text-xs text-red-600">
                    {error}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    value={draft}
                    onChange={(event) => setDraft(event.target.value)}
                    maxLength={600}
                    placeholder="Ask about a product..."
                    aria-label="Your product question"
                    className="min-w-0 flex-1 rounded-full border border-gray-200 px-4 py-3 text-sm text-gray-900 outline-none focus:border-orange-400 focus:ring-2 focus:ring-orange-100"
                  />
                  <button
                    type="submit"
                    disabled={loading || !draft.trim()}
                    aria-label="Send message"
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-orange-500 text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <FaPaperPlane />
                  </button>
                </div>
              </form>
            </>
          )}
        </section>
      )}

      <button
        type="button"
        onClick={() => setIsOpen((open) => !open)}
        aria-expanded={isOpen}
        aria-label={isOpen ? "Close AI shopping assistant" : "Open AI shopping assistant"}
        className="flex h-14 items-center gap-2 rounded-full bg-orange-600 px-5 font-bold text-white shadow-xl transition hover:-translate-y-0.5 hover:bg-orange-700"
      >
        {isOpen ? <FaTimes aria-hidden="true" /> : <FaRobot aria-hidden="true" />}
        <span>Ask AI</span>
      </button>
    </div>
  );
}
