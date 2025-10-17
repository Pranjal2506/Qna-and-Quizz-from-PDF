import axios from "axios";
import React, { useState } from "react";
import ReactMarkdown from "react-markdown";

const Qnabot = () => {
  const [query, setQuery] = useState("");
  const [answer, setAnswer] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e?.preventDefault();
    setError("");
    if (!query.trim()) {
      setError("Please enter a question.");
      return;
    }

    try {
      setLoading(true);
      const form = new FormData();
      form.append("query", query);

      const res = await axios.post("https://qna-and-quizz-from-pdf.onrender.com/queryans", form, {
        headers: { "Content-Type": "multipart/form-data" },
      });

      setAnswer(res?.data?.answer ?? "No answer returned");
    } catch (err) {
      console.error(err);
      setError("Failed to get answer. Try again later.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-3xl mx-auto p-6 bg-gradient-to-br from-white/60 to-sky-50 rounded-2xl shadow-lg">
      <h2 className="text-2xl font-semibold text-slate-800 mb-2">PDF Q&amp;A</h2>
      <p className="text-sm text-slate-500 mb-4">Ask questions about the uploaded PDF and get concise answers.</p>

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <label className="sr-only" htmlFor="qna-query">Enter your question</label>
        <input
          id="qna-query"
          className="w-full px-4 py-3 rounded-lg border border-slate-200 focus:outline-none focus:ring-2 focus:ring-sky-300"
          type="text"
          placeholder="e.g. Can I learn React js with this pdf?"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />

        <div className="flex gap-3 items-center">
          <button
            type="submit"
            className="inline-flex items-center gap-2 px-4 py-2 bg-sky-600 hover:bg-sky-700 text-white rounded-md shadow-sm"
            disabled={loading}
          >
            {loading ? "Thinking..." : "Ask"}
          </button>
          <button
            type="button"
            onClick={() => { setQuery(""); setAnswer(""); setError(""); }}
            className="px-3 py-2 border border-slate-200 rounded-md text-sm text-slate-700 hover:bg-slate-50"
          >
            Clear
          </button>
          {error && <span className="text-red-600 text-sm ml-3">{error}</span>}
        </div>

        <div className="mt-2">
          <label className="block text-sm text-slate-600 mb-1">Answer</label>
          <div className="min-h-[120px] p-4 bg-white/80 border border-slate-100 rounded-lg text-slate-800 whitespace-pre-wrap">
            {answer ? <ReactMarkdown>{answer}</ReactMarkdown> : <span className="text-slate-400">No answer yet — ask a question above.</span>}
          </div>
        </div>
      </form>
    </div>
  );
};

export default Qnabot;