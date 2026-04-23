"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ChevronRight,
  Clock,
  Video,
  Presentation,
  FileText,
  ClipboardCheck,
  Play,
  CheckCircle2,
  Circle,
  Award,
  AlertCircle,
} from "lucide-react";
import type { Module, ModuleItem } from "@/lib/types";
import { ProgressBar } from "@/components/ProgressBar";
import { createClient } from "@/lib/supabase-client";
import { QUIZ_QUESTIONS } from "@/lib/quiz-data";

const iconForType = (t: ModuleItem["item_type"]) => {
  if (t === "video") return Video;
  if (t === "deck") return Presentation;
  if (t === "pdf") return FileText;
  return ClipboardCheck;
};

// Accepts Loom ID, YouTube ID, or a full URL to either platform (or a raw mp4).
// Examples of valid content_ref values:
//   "a1b2c3d4e5f6..."                              → ambiguous; see below
//   "loom:a1b2c3d4e5f6..."                          → Loom (explicit prefix)
//   "https://www.loom.com/share/a1b2c3..."          → Loom
//   "https://www.loom.com/embed/a1b2c3..."          → Loom
//   "https://youtu.be/dQw4w9WgXcQ"                  → YouTube
//   "https://www.youtube.com/watch?v=dQw4w9WgXcQ"   → YouTube
//   "yt:dQw4w9WgXcQ"                                → YouTube (explicit prefix)
//   "dQw4w9WgXcQ"                                   → treated as YouTube ID (11 chars)
// For bare Loom IDs (32-char hex), use the "loom:" prefix or a full URL.
export function resolveVideoEmbedUrl(ref: string): string {
  const trimmed = ref.trim();

  // Explicit prefixes win
  if (trimmed.startsWith("loom:")) {
    return `https://www.loom.com/embed/${trimmed.slice(5)}`;
  }
  if (trimmed.startsWith("yt:") || trimmed.startsWith("youtube:")) {
    return `https://www.youtube.com/embed/${trimmed.split(":")[1]}`;
  }

  // Full URLs
  if (trimmed.startsWith("http")) {
    // Loom share URL → swap to embed URL
    const loomMatch = trimmed.match(/loom\.com\/(?:share|embed)\/([a-zA-Z0-9]+)/);
    if (loomMatch) return `https://www.loom.com/embed/${loomMatch[1]}`;

    // YouTube in any of its forms
    const ytMatch = trimmed.match(
      /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]+)/
    );
    if (ytMatch) return `https://www.youtube.com/embed/${ytMatch[1]}`;

    // Anything else — return as-is and hope it's embeddable
    return trimmed;
  }

  // Bare ID — YouTube IDs are 11 chars, Loom IDs are 32 hex chars
  if (/^[a-f0-9]{20,}$/i.test(trimmed)) {
    return `https://www.loom.com/embed/${trimmed}`;
  }
  return `https://www.youtube.com/embed/${trimmed}`;
}

const PLACEHOLDER_REFS = new Set([
  "REPLACE_WITH_YOUTUBE_ID",
  "REPLACE_WITH_LOOM_ID",
  "REPLACE_WITH_VIDEO_ID",
]);

export function isPlaceholderRef(ref: string): boolean {
  return PLACEHOLDER_REFS.has(ref.trim());
}

export function ModuleViewClient({
  module,
  initialCompletedIds,
}: {
  module: Module;
  initialCompletedIds: string[];
}) {
  const [completedIds, setCompletedIds] = useState<Set<string>>(
    new Set(initialCompletedIds)
  );
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [selectedVideoRef, setSelectedVideoRef] = useState<string | null>(() => {
    const firstVideo = module.items.find((i) => i.item_type === "video");
    return firstVideo?.content_ref ?? null;
  });

  const supabase = createClient();

  const toggleItem = async (itemId: string, quizScore?: number) => {
    const isDone = completedIds.has(itemId);
    const newSet = new Set(completedIds);

    if (isDone && quizScore === undefined) {
      newSet.delete(itemId);
      setCompletedIds(newSet);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase
          .from("user_progress")
          .delete()
          .eq("user_id", user.id)
          .eq("item_id", itemId);
      }
    } else {
      newSet.add(itemId);
      setCompletedIds(newSet);
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        await supabase.from("user_progress").upsert({
          user_id: user.id,
          item_id: itemId,
          quiz_score: quizScore ?? null,
          completed_at: new Date().toISOString(),
        });
      }
    }
  };

  const total = module.items.length;
  const doneCount = module.items.filter((i) => completedIds.has(i.id)).length;
  const pct = total ? Math.round((doneCount / total) * 100) : 0;

  if (activeQuizId) {
    return (
      <QuizView
        quizId={activeQuizId}
        onExit={() => setActiveQuizId(null)}
        onComplete={async (score) => {
          await toggleItem(activeQuizId, score);
          setActiveQuizId(null);
        }}
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-6 py-10">
      <Link
        href="/dashboard"
        className="text-xs font-mono tracking-widest text-neutral-500 hover:text-[#03fcfc] mb-6 flex items-center gap-2"
      >
        <ChevronRight className="w-3 h-3 rotate-180" />
        BACK TO DASHBOARD
      </Link>

      <div className="mb-8 pb-8 border-b border-neutral-800">
        <div className="text-xs font-mono tracking-widest text-[#03fcfc] mb-2">
          {module.category.toUpperCase()} // MODULE
        </div>
        <h1 className="text-4xl font-black tracking-tight mb-4">{module.title}</h1>
        <div className="flex items-center gap-6 text-sm text-neutral-400">
          <span className="flex items-center gap-2">
            <Clock className="w-4 h-4" />
            {module.duration_label}
          </span>
          <span>
            {doneCount}/{total} complete
          </span>
          <span className="flex-1 max-w-xs">
            <ProgressBar pct={pct} />
          </span>
          <span className="font-mono">{pct}%</span>
        </div>
      </div>

      {/* Video player area */}
      <div className="mb-8 aspect-video bg-neutral-900 border border-neutral-800 relative overflow-hidden">
        {selectedVideoRef && !isPlaceholderRef(selectedVideoRef) ? (
          <iframe
            key={selectedVideoRef}
            src={resolveVideoEmbedUrl(selectedVideoRef)}
            className="absolute inset-0 w-full h-full"
            allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
            allowFullScreen
          />
        ) : (
          <div className="absolute inset-0 flex items-center justify-center">
            <div
              className="absolute inset-0 opacity-20"
              style={{
                backgroundImage:
                  "linear-gradient(rgba(3,252,252,0.2) 1px, transparent 1px), linear-gradient(90deg, rgba(3,252,252,0.2) 1px, transparent 1px)",
                backgroundSize: "20px 20px",
              }}
            />
            <div className="relative text-center">
              <div className="w-20 h-20 bg-[#03fcfc]/20 border border-[#03fcfc] text-[#03fcfc] flex items-center justify-center mx-auto mb-4">
                <Play className="w-8 h-8" />
              </div>
              <div className="text-xs font-mono tracking-widest text-neutral-500">
                VIDEO NOT YET UPLOADED
              </div>
              <div className="text-sm text-neutral-400 mt-2 max-w-md px-4">
                Set <span className="font-mono text-[#03fcfc]">content_ref</span> on this item in{" "}
                <span className="font-mono">module_items</span> — Loom ID, YouTube ID, or full URL.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Items list */}
      <div className="space-y-2">
        <div className="text-xs font-mono tracking-widest text-neutral-500 mb-3">
          MODULE CONTENT
        </div>
        {module.items.map((item, idx) => {
          const Icon = iconForType(item.item_type);
          const isDone = completedIds.has(item.id);
          const isQuiz = item.item_type === "quiz";
          const isVideo = item.item_type === "video";
          const isFile = item.item_type === "deck" || item.item_type === "pdf";

          return (
            <div
              key={item.id}
              className="flex items-center gap-4 p-4 border border-neutral-800 bg-neutral-900 hover:border-neutral-700 transition-colors"
            >
              <div className="text-[10px] font-mono text-neutral-600 tracking-widest w-6">
                {String(idx + 1).padStart(2, "0")}
              </div>

              <div
                className={`w-10 h-10 flex items-center justify-center flex-shrink-0 ${
                  isDone ? "bg-[#03fcfc]/20 text-[#03fcfc]" : "bg-neutral-800 text-neutral-400"
                }`}
              >
                <Icon className="w-4 h-4" />
              </div>

              <div className="flex-1 min-w-0">
                <div className={`font-medium ${isDone ? "text-neutral-400" : "text-white"}`}>
                  {item.title}
                </div>
                <div className="text-xs text-neutral-500 mt-0.5 flex items-center gap-2">
                  <span className="uppercase tracking-wider font-mono">{item.item_type}</span>
                  <span>•</span>
                  <span>{item.duration_label}</span>
                </div>
              </div>

              <div className="flex items-center gap-2">
                {isVideo && item.content_ref && !isPlaceholderRef(item.content_ref) && (
                  <button
                    onClick={() => setSelectedVideoRef(item.content_ref)}
                    className="text-xs font-mono tracking-widest px-3 py-2 border border-neutral-700 hover:border-[#03fcfc] hover:text-[#03fcfc]"
                  >
                    PLAY
                  </button>
                )}
                {isFile && item.content_ref && (
                  <FileDownloadButton storagePath={item.content_ref} />
                )}
                {isQuiz ? (
                  <button
                    onClick={() => setActiveQuizId(item.content_ref || item.id)}
                    className="text-xs font-mono tracking-widest px-4 py-2 border border-[#03fcfc] text-[#03fcfc] hover:bg-[#03fcfc] hover:text-black transition-colors"
                  >
                    {isDone ? "RETAKE" : "START"}
                  </button>
                ) : (
                  <button
                    onClick={() => toggleItem(item.id)}
                    className="text-xs font-mono tracking-widest flex items-center gap-2 text-neutral-400 hover:text-[#03fcfc] px-3 py-2"
                  >
                    {isDone ? (
                      <>
                        <CheckCircle2 className="w-4 h-4 text-[#03fcfc]" />
                        DONE
                      </>
                    ) : (
                      <>
                        <Circle className="w-4 h-4" />
                        MARK COMPLETE
                      </>
                    )}
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function FileDownloadButton({ storagePath }: { storagePath: string }) {
  const [loading, setLoading] = useState(false);

  const handleDownload = async () => {
    setLoading(true);
    const supabase = createClient();
    // Signed URL valid for 1 hour
    const { data, error } = await supabase.storage
      .from("training-content")
      .createSignedUrl(storagePath, 3600);
    setLoading(false);
    if (error || !data) {
      alert("File not found. Upload it to the training-content bucket first.");
      return;
    }
    window.open(data.signedUrl, "_blank");
  };

  return (
    <button
      onClick={handleDownload}
      disabled={loading}
      className="text-xs font-mono tracking-widest px-3 py-2 border border-neutral-700 hover:border-[#03fcfc] hover:text-[#03fcfc] disabled:opacity-50"
    >
      {loading ? "…" : "OPEN"}
    </button>
  );
}

// -------------- QUIZ --------------

function QuizView({
  quizId,
  onExit,
  onComplete,
}: {
  quizId: string;
  onExit: () => void;
  onComplete: (score: number) => void;
}) {
  const questions = QUIZ_QUESTIONS[quizId] || [];
  const [idx, setIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});
  const [submitted, setSubmitted] = useState(false);

  if (questions.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-6 py-20 text-center">
        <div className="text-neutral-400">No questions configured for this quiz yet.</div>
        <button onClick={onExit} className="mt-6 text-[#03fcfc]">
          Go back
        </button>
      </div>
    );
  }

  const current = questions[idx];
  const isLast = idx === questions.length - 1;

  if (submitted) {
    const score = questions.reduce(
      (acc, q, i) => acc + (answers[i] === q.correct ? 1 : 0),
      0
    );
    const pct = Math.round((score / questions.length) * 100);
    const passed = pct >= 70;

    return (
      <div className="max-w-2xl mx-auto px-6 py-16">
        <div className="border border-neutral-800 bg-neutral-900 p-10 text-center">
          <div
            className={`w-20 h-20 mx-auto mb-6 flex items-center justify-center ${
              passed ? "bg-[#03fcfc] text-black" : "bg-red-900 text-white"
            }`}
          >
            {passed ? <Award className="w-10 h-10" /> : <AlertCircle className="w-10 h-10" />}
          </div>
          <div className="text-xs font-mono tracking-widest text-neutral-500 mb-2">
            {passed ? "PASSED" : "NOT PASSED"}
          </div>
          <div className="text-5xl font-black mb-2">{pct}%</div>
          <div className="text-neutral-400 mb-8">
            {score} of {questions.length} correct{" "}
            {passed ? "• Certification recorded" : "• Retake required (70%)"}
          </div>
          <div className="flex gap-3 justify-center">
            <button
              onClick={onExit}
              className="px-6 py-3 border border-neutral-700 hover:border-[#03fcfc] transition-colors text-sm font-mono tracking-widest"
            >
              BACK
            </button>
            {passed ? (
              <button
                onClick={() => onComplete(pct)}
                className="px-6 py-3 bg-[#03fcfc] hover:bg-[#5afdfd] text-black font-bold text-sm font-mono tracking-widest"
              >
                SAVE RESULT
              </button>
            ) : (
              <button
                onClick={() => {
                  setIdx(0);
                  setAnswers({});
                  setSubmitted(false);
                }}
                className="px-6 py-3 bg-[#03fcfc] hover:bg-[#5afdfd] text-black font-bold text-sm font-mono tracking-widest"
              >
                RETAKE
              </button>
            )}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-6 py-10">
      <div className="mb-6 flex items-center justify-between">
        <div className="text-xs font-mono tracking-widest text-neutral-500">
          QUESTION {idx + 1} / {questions.length}
        </div>
        <button
          onClick={onExit}
          className="text-xs font-mono tracking-widest text-neutral-500 hover:text-[#03fcfc]"
        >
          EXIT QUIZ
        </button>
      </div>

      <ProgressBar pct={((idx + 1) / questions.length) * 100} />

      <div className="mt-10 border border-neutral-800 bg-neutral-900 p-8">
        <h2 className="text-2xl font-bold mb-8">{current.q}</h2>
        <div className="space-y-3">
          {current.opts.map((opt, i) => {
            const selected = answers[idx] === i;
            return (
              <button
                key={i}
                onClick={() => setAnswers({ ...answers, [idx]: i })}
                className={`w-full text-left p-4 border transition-colors flex items-center gap-4 ${
                  selected
                    ? "border-[#03fcfc] bg-[#03fcfc]/10"
                    : "border-neutral-800 hover:border-neutral-600"
                }`}
              >
                <div
                  className={`w-8 h-8 flex items-center justify-center text-xs font-mono font-bold ${
                    selected ? "bg-[#03fcfc] text-black" : "bg-neutral-800 text-neutral-400"
                  }`}
                >
                  {String.fromCharCode(65 + i)}
                </div>
                <span className={selected ? "text-white" : "text-neutral-300"}>{opt}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-6 flex justify-between">
        <button
          onClick={() => setIdx(Math.max(0, idx - 1))}
          disabled={idx === 0}
          className="px-6 py-3 border border-neutral-800 text-sm font-mono tracking-widest disabled:opacity-30 hover:border-neutral-600"
        >
          PREV
        </button>
        {isLast ? (
          <button
            onClick={() => setSubmitted(true)}
            disabled={answers[idx] === undefined}
            className="px-6 py-3 bg-[#03fcfc] hover:bg-[#5afdfd] text-black font-bold text-sm font-mono tracking-widest disabled:opacity-30"
          >
            SUBMIT
          </button>
        ) : (
          <button
            onClick={() => setIdx(idx + 1)}
            disabled={answers[idx] === undefined}
            className="px-6 py-3 bg-[#03fcfc] hover:bg-[#5afdfd] text-black font-bold text-sm font-mono tracking-widest disabled:opacity-30"
          >
            NEXT
          </button>
        )}
      </div>
    </div>
  );
}
