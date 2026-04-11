"use client";

import { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Header } from "@/components/layout/header";
import { useThemePreference } from "@/lib/hooks/useThemePreference";
import {
  Brain,
  Code2,
  FileText,
  Lightbulb,
  Loader2,
  Send,
  ChevronDown,
  ChevronUp,
  Sparkles,
  Shield,
  Eye,
  TrendingUp,
  Clock,
  BarChart3,
  AlertTriangle,
  CheckCircle2,
  XCircle,
  History,
  Bug,
  CircleAlert,
  MessageSquareWarning,
  ArrowLeft,
  ListChecks,
} from "lucide-react";

/* ------------------------------------------------------------------ */
/*  Types                                                              */
/* ------------------------------------------------------------------ */

interface EvaluatorFeedback {
  verdict: string;
  issues: string[];
}

interface EvaluationResult {
  input_type: string;
  scores: { auto: number; ai: number; human: number };
  weights: { auto: number; ai: number; human: number };
  conflict: number;
  final_score: number;
  confidence: number;
  explanation: string[];
  feedback?: {
    auto: EvaluatorFeedback;
    ai: EvaluatorFeedback;
    human: EvaluatorFeedback;
  };
}

interface HistoryItem extends EvaluationResult {
  id: number;
  input_data: string;
  auto_score: number;
  ai_score: number;
  human_score: number;
  auto_weight: number;
  ai_weight: number;
  human_weight: number;
  created_at: string;
}

type InputMode = "code" | "text" | "problem_solving";
type CodeQuestion = "binary_search" | "fibonacci" | "palindrome";
type Language = "python" | "javascript" | "java" | "cpp";

interface TestCaseDisplayResult {
  test_case_id: number;
  input: string;
  expected_output: string;
  actual_output?: string | null;
  passed: boolean;
  status: string;
  error?: string | null;
}

const LANGUAGE_LABELS: Record<Language, string> = {
  python: "Python",
  javascript: "JavaScript",
  java: "Java",
  cpp: "C++",
};

const FIXED_QUESTIONS: Record<CodeQuestion, {
  id: CodeQuestion;
  title: string;
  description: string;
  templates: Record<Language, string>;
  testCases: { id: number; input: string; expected_output: string }[];
}> = {
  binary_search: {
    id: "binary_search",
    title: "Binary Search",
    description: "Given a sorted integer array and a target, find its 0-based index using binary search. Print -1 if not found.",
    templates: {
      python: `arr = list(map(int, input().split()))
target = int(input())

def binary_search(arr, target):
    # Write your implementation here
    pass

print(binary_search(arr, target))`,
      javascript: `const lines = require('fs').readFileSync(0, 'utf8').trim().split('\\n');
const arr = lines[0].trim().split(' ').map(Number);
const target = Number(lines[1].trim());

function binarySearch(arr, target) {
    // Write your implementation here
}

console.log(binarySearch(arr, target));`,
      java: `import java.util.Scanner;

public class Solution {
    static int binarySearch(int[] arr, int target) {
        // Write your implementation here
        return -1;
    }

    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String[] parts = sc.nextLine().trim().split("\\\\s+");
        int[] arr = new int[parts.length];
        for (int i = 0; i < parts.length; i++) arr[i] = Integer.parseInt(parts[i]);
        int target = Integer.parseInt(sc.nextLine().trim());
        System.out.println(binarySearch(arr, target));
    }
}`,
      cpp: `#include <iostream>
#include <vector>
#include <sstream>
using namespace std;

int binarySearch(vector<int>& arr, int target) {
    // Write your implementation here
    return -1;
}

int main() {
    string line;
    getline(cin, line);
    istringstream iss(line);
    vector<int> arr;
    int x;
    while (iss >> x) arr.push_back(x);
    int target;
    cin >> target;
    cout << binarySearch(arr, target) << endl;
    return 0;
}`,
    },
    testCases: [
      { id: 1, input: "1 3 5 7 9\n5", expected_output: "2" },
      { id: 2, input: "2 4 6 8 10\n1", expected_output: "-1" },
      { id: 3, input: "1\n1", expected_output: "0" },
      { id: 4, input: "1 2 3 4 5\n5", expected_output: "4" },
      { id: 5, input: "10 20 30 40 50\n30", expected_output: "2" },
    ],
  },
  fibonacci: {
    id: "fibonacci",
    title: "Fibonacci Series",
    description: "Given N, print the first N Fibonacci numbers (F(0)=0, F(1)=1, ...) separated by spaces.",
    templates: {
      python: `n = int(input())

# Print first n Fibonacci numbers separated by spaces
# F(0)=0, F(1)=1, F(2)=1, F(3)=2, ...`,
      javascript: `const n = parseInt(require('fs').readFileSync(0, 'utf8').trim());

// Print first n Fibonacci numbers separated by spaces
// F(0)=0, F(1)=1, F(2)=1, F(3)=2, ...`,
      java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        int n = Integer.parseInt(sc.nextLine().trim());
        // Print first n Fibonacci numbers separated by spaces
        // F(0)=0, F(1)=1, F(2)=1, F(3)=2, ...
    }
}`,
      cpp: `#include <iostream>
using namespace std;

int main() {
    int n;
    cin >> n;
    // Print first n Fibonacci numbers separated by spaces
    // F(0)=0, F(1)=1, F(2)=1, F(3)=2, ...
    return 0;
}`,
    },
    testCases: [
      { id: 1, input: "1", expected_output: "0" },
      { id: 2, input: "5", expected_output: "0 1 1 2 3" },
      { id: 3, input: "8", expected_output: "0 1 1 2 3 5 8 13" },
      { id: 4, input: "2", expected_output: "0 1" },
      { id: 5, input: "10", expected_output: "0 1 1 2 3 5 8 13 21 34" },
    ],
  },
  palindrome: {
    id: "palindrome",
    title: "Reverse Palindrome",
    description: "Check if a string reads the same forwards and backwards. Print 'Yes' if palindrome, 'No' otherwise.",
    templates: {
      python: `s = input()

# Check if s is a palindrome
# Print 'Yes' or 'No'`,
      javascript: `const s = require('fs').readFileSync(0, 'utf8').trim();

// Check if s is a palindrome
// Print 'Yes' or 'No'`,
      java: `import java.util.Scanner;

public class Solution {
    public static void main(String[] args) {
        Scanner sc = new Scanner(System.in);
        String s = sc.nextLine().trim();
        // Check if s is a palindrome
        // Print 'Yes' or 'No'
    }
}`,
      cpp: `#include <iostream>
#include <string>
#include <algorithm>
using namespace std;

int main() {
    string s;
    cin >> s;
    // Check if s is a palindrome
    // Print 'Yes' or 'No'
    return 0;
}`,
    },
    testCases: [
      { id: 1, input: "racecar", expected_output: "Yes" },
      { id: 2, input: "hello", expected_output: "No" },
      { id: 3, input: "madam", expected_output: "Yes" },
      { id: 4, input: "abcba", expected_output: "Yes" },
      { id: 5, input: "python", expected_output: "No" },
    ],
  },
};

/* ------------------------------------------------------------------ */
/*  Animated Radial Gauge                                              */
/* ------------------------------------------------------------------ */

function RadialGauge({
  score,
  label,
  icon: Icon,
  color,
  delay = 0,
}: {
  score: number;
  label: string;
  icon: React.ElementType;
  color: string;
  delay?: number;
}) {
  const radius = 54;
  const circumference = 2 * Math.PI * radius;
  const pct = score * 100;

  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.6, delay }}
      className="flex flex-col items-center"
    >
      <div className="relative w-36 h-36">
        <svg viewBox="0 0 120 120" className="w-full h-full -rotate-90">
          <circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            className="stroke-black/5 dark:stroke-white/6"
            strokeWidth="8"
          />
          <motion.circle
            cx="60"
            cy="60"
            r={radius}
            fill="none"
            stroke={color}
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={circumference}
            initial={{ strokeDashoffset: circumference }}
            animate={{
              strokeDashoffset: circumference - (pct / 100) * circumference,
            }}
            transition={{ duration: 1.4, delay: delay + 0.3, ease: "easeOut" }}
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <Icon className="w-5 h-5 mb-1" style={{ color }} />
          <motion.span
            className="text-2xl font-bold text-black dark:text-white"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: delay + 0.8 }}
          >
            {pct.toFixed(0)}
          </motion.span>
        </div>
      </div>
      <span className="mt-2 text-sm font-medium text-gray-500 dark:text-zinc-400">{label}</span>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Weight Bar                                                         */
/* ------------------------------------------------------------------ */

function WeightBar({
  weights,
}: {
  weights: { auto: number; ai: number; human: number };
}) {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ delay: 1.2 }}
      className="w-full"
    >
      <div className="flex items-center justify-between mb-2">
        <span className="text-xs font-medium text-gray-500 dark:text-zinc-500 uppercase tracking-wider">
          Weight Distribution
        </span>
      </div>
      <div className="flex h-3 rounded-full overflow-hidden bg-gray-200/60 dark:bg-zinc-800/50">
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${weights.auto * 100}%` }}
          transition={{ duration: 0.8, delay: 1.4 }}
          className="bg-cyan-500"
          title={`Auto: ${(weights.auto * 100).toFixed(1)}%`}
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${weights.ai * 100}%` }}
          transition={{ duration: 0.8, delay: 1.5 }}
          className="bg-violet-500"
          title={`AI: ${(weights.ai * 100).toFixed(1)}%`}
        />
        <motion.div
          initial={{ width: 0 }}
          animate={{ width: `${weights.human * 100}%` }}
          transition={{ duration: 0.8, delay: 1.6 }}
          className="bg-amber-500"
          title={`Human: ${(weights.human * 100).toFixed(1)}%`}
        />
      </div>
      <div className="flex justify-between mt-1.5 text-[11px] text-gray-500 dark:text-zinc-500">
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-cyan-500 inline-block" />
          Auto {(weights.auto * 100).toFixed(0)}%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-violet-500 inline-block" />
          AI {(weights.ai * 100).toFixed(0)}%
        </span>
        <span className="flex items-center gap-1">
          <span className="w-2 h-2 rounded-full bg-amber-500 inline-block" />
          Human {(weights.human * 100).toFixed(0)}%
        </span>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Conflict Badge                                                     */
/* ------------------------------------------------------------------ */

function ConflictBadge({ conflict }: { conflict: number }) {
  let color = "text-emerald-600 bg-emerald-100 border-emerald-200 dark:text-emerald-400 dark:bg-emerald-400/10 dark:border-emerald-400/20";
  let icon = CheckCircle2;
  let label = "Low Conflict";
  if (conflict > 0.3) {
    color = "text-red-600 bg-red-100 border-red-200 dark:text-red-400 dark:bg-red-400/10 dark:border-red-400/20";
    icon = XCircle;
    label = "High Conflict";
  } else if (conflict > 0.15) {
    color = "text-amber-600 bg-amber-100 border-amber-200 dark:text-amber-400 dark:bg-amber-400/10 dark:border-amber-400/20";
    icon = AlertTriangle;
    label = "Moderate";
  }
  const IconComp = icon;

  return (
    <motion.div
      initial={{ opacity: 0, scale: 0.8 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ delay: 1.0 }}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-medium border ${color}`}
    >
      <IconComp className="w-3.5 h-3.5" />
      {label} ({(conflict * 100).toFixed(1)}%)
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                          */
/* ------------------------------------------------------------------ */

export default function EvaluatePage() {
  useThemePreference();

  const [inputMode, setInputMode] = useState<InputMode>("code");
  const [inputData, setInputData] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<EvaluationResult | null>(null);
  const [currentStep, setCurrentStep] = useState<number>(0);
  const [history, setHistory] = useState<HistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState(false);
  const [expandedHistoryId, setExpandedHistoryId] = useState<number | null>(null);
  const [evaluationError, setEvaluationError] = useState<string | null>(null);
  const [selectedQuestion, setSelectedQuestion] = useState<CodeQuestion>("binary_search");
  const [selectedLanguage, setSelectedLanguage] = useState<Language>("python");
  const [testCaseResults, setTestCaseResults] = useState<TestCaseDisplayResult[] | null>(null);
  const resultRef = useRef<HTMLDivElement>(null);
  const textareaRef = useRef<HTMLTextAreaElement>(null);

  useEffect(() => {
    document.title = "MMEE Evaluator · SensAI";
  }, []);

  // Auto-populate template when question, language, or code mode changes
  useEffect(() => {
    if (inputMode === "code") {
      setInputData(FIXED_QUESTIONS[selectedQuestion].templates[selectedLanguage]);
      setTestCaseResults(null);
    }
  }, [selectedQuestion, selectedLanguage, inputMode]);

  // Fetch history on mount
  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    if (!process.env.NEXT_PUBLIC_BACKEND_URL) return;
    try {
      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/evaluate/history?limit=20`
      );
      if (res.ok) {
        const data = await res.json();
        setHistory(data);
      }
    } catch (e) {
      // History is non-critical; silently ignore fetch failures
    }
  };

  const handleEvaluate = async () => {
    if (!inputData.trim() || isLoading) return;

    setIsLoading(true);
    setResult(null);
    setCurrentStep(0);
    setEvaluationError(null);
    setTestCaseResults(null);

    try {
      const body: Record<string, string> = { input_data: inputData };
      if (inputMode === "code") {
        body.question_id = selectedQuestion;
        body.language = selectedLanguage;
      }

      const res = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/evaluate`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(body),
        }
      );

      if (!res.ok) throw new Error(`Server returned ${res.status}`);

      const reader = res.body?.getReader();
      if (!reader) throw new Error("No response body");

      const decoder = new TextDecoder();
      let buffer = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        buffer += decoder.decode(value, { stream: true });
        const lines = buffer.split("\n");
        buffer = lines.pop() || "";

        for (const line of lines) {
          if (!line.trim()) continue;
          try {
            const parsed = JSON.parse(line);
            if (parsed.step) setCurrentStep(parsed.step);
            if (parsed.step === 3 && parsed.result?.test_results) {
              setTestCaseResults(parsed.result.test_results);
            }
            if (parsed.step === 8 && parsed.result) {
              setResult(parsed.result);
              setTimeout(() => {
                resultRef.current?.scrollIntoView({
                  behavior: "smooth",
                  block: "start",
                });
              }, 200);
            }
          } catch {
            // skip parse errors
          }
        }
      }

      // Refresh history
      await fetchHistory();
    } catch (e: any) {
      const isNetworkError = e instanceof TypeError && e.message === "Failed to fetch";
      setEvaluationError(
        isNetworkError
          ? "Cannot reach the backend server. Make sure it is running on http://localhost:8000."
          : `Evaluation failed: ${e.message}`
      );
    } finally {
      setIsLoading(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter" && (e.ctrlKey || e.metaKey)) {
      handleEvaluate();
    }
  };

  const modes: { key: InputMode; icon: React.ElementType; label: string }[] = [
    { key: "code", icon: Code2, label: "Code" },
    { key: "text", icon: FileText, label: "Text" },
    { key: "problem_solving", icon: Lightbulb, label: "Problem Solving" },
  ];

  const stepLabels: Record<number, string> = {
    1: "Classifying input type…",
    2: "Extracting features…",
    3: "Running evaluators…",
    8: "Computing final score…",
  };

  const placeholders: Record<InputMode, string> = {
    code: `def fibonacci(n):\n    if n <= 1:\n        return n\n    a, b = 0, 1\n    for _ in range(2, n + 1):\n        a, b = b, a + b\n    return b`,
    text: `Artificial intelligence has transformed modern education by enabling personalized learning experiences. Through adaptive algorithms, AI systems can identify individual student strengths and weaknesses, tailoring content delivery to optimize learning outcomes...`,
    problem_solving: `Problem: Find the maximum subarray sum in [-2, 1, -3, 4, -1, 2, 1, -5, 4]\n\nStep 1: Use Kadane's algorithm\nStep 2: Initialize max_current = max_global = -2\nStep 3: Iterate through the array...\nStep 4: Track running sum, reset when negative\nAnswer: Maximum subarray sum is 6 (subarray [4, -1, 2, 1])`,
  };

  return (
    <div className="min-h-screen bg-white dark:bg-black text-black dark:text-white">
      {/* sensAI Header */}
      <Header showCreateCourseButton={false} />

      {/* Background gradient effects */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute top-0 left-1/4 w-[600px] h-[600px] bg-violet-500/3 dark:bg-violet-600/5 rounded-full blur-[120px]" />
        <div className="absolute bottom-0 right-1/4 w-[500px] h-[500px] bg-cyan-500/3 dark:bg-cyan-600/5 rounded-full blur-[120px]" />
      </div>

      <div className="relative max-w-5xl mx-auto px-4 sm:px-6 py-8 sm:py-12">
        {/* Page Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="text-center mb-10"
        >
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-violet-500/10 border border-violet-500/20 text-violet-600 dark:text-violet-400 text-xs font-medium mb-4">
            <Brain className="w-3.5 h-3.5" />
            Multi-Modal Evaluation Engine
          </div>
          <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-black via-gray-700 to-gray-500 dark:from-white dark:via-zinc-200 dark:to-zinc-400 bg-clip-text text-transparent">
            MMEE Evaluator
          </h1>
          <p className="mt-2 text-gray-500 dark:text-zinc-500 text-sm max-w-xl mx-auto">
            Evaluate code, text, and problem-solving with three independent AI
            scorers, conflict detection, and dynamic scoring fusion.
          </p>
        </motion.div>

        {/* Input Section */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.15 }}
          className="rounded-2xl border border-gray-200 dark:border-zinc-800/80 bg-gray-50/80 dark:bg-zinc-900/60 backdrop-blur-xl overflow-hidden shadow-xl dark:shadow-2xl dark:shadow-black/40"
        >
          {/* Mode selector */}
          <div className="flex border-b border-gray-200 dark:border-zinc-800/80">
            {modes.map((m) => {
              const active = inputMode === m.key;
              return (
                <button
                  key={m.key}
                  onClick={() => setInputMode(m.key)}
                  className={`flex-1 flex items-center justify-center gap-2 py-3.5 text-sm font-medium transition-all duration-200 ${
                    active
                      ? "text-black dark:text-white bg-white dark:bg-zinc-800/50 border-b-2 border-violet-500"
                      : "text-gray-400 dark:text-zinc-500 hover:text-gray-700 dark:hover:text-zinc-300 hover:bg-gray-100/50 dark:hover:bg-zinc-800/20"
                  }`}
                  id={`mode-${m.key}`}
                >
                  <m.icon className="w-4 h-4" />
                  {m.label}
                </button>
              );
            })}
          </div>

          {/* Question Selector + Test Cases — Code Mode Only */}
          {inputMode === "code" && (
            <div className="px-4 pt-4 space-y-3">
              {/* Question selector cards */}
              <div>
                <p className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Choose a Question
                </p>
                <div className="grid grid-cols-3 gap-2">
                  {(["binary_search", "fibonacci", "palindrome"] as CodeQuestion[]).map((qId) => {
                    const isActive = selectedQuestion === qId;
                    return (
                      <button
                        key={qId}
                        onClick={() => setSelectedQuestion(qId)}
                        className={`text-left px-3 py-2.5 rounded-lg border text-xs font-medium transition-all ${
                          isActive
                            ? "border-cyan-500/50 bg-cyan-500/10 text-cyan-600 dark:text-cyan-400"
                            : "border-gray-200 dark:border-zinc-800/60 bg-white dark:bg-zinc-900/30 text-gray-500 dark:text-zinc-400 hover:border-gray-300 dark:hover:border-zinc-600/60 hover:text-gray-700 dark:hover:text-zinc-200"
                        }`}
                      >
                        {FIXED_QUESTIONS[qId].title}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Language selector */}
              <div>
                <p className="text-[11px] font-semibold text-gray-400 dark:text-zinc-500 uppercase tracking-wider mb-2">
                  Language
                </p>
                <div className="flex gap-2 flex-wrap">
                  {(["python", "javascript", "java", "cpp"] as Language[]).map((lang) => (
                    <button
                      key={lang}
                      onClick={() => setSelectedLanguage(lang)}
                      className={`px-3 py-1.5 rounded-lg border text-xs font-medium transition-all ${
                        selectedLanguage === lang
                          ? "border-violet-500/50 bg-violet-500/10 text-violet-600 dark:text-violet-400"
                          : "border-gray-200 dark:border-zinc-800/60 bg-white dark:bg-zinc-900/30 text-gray-500 dark:text-zinc-400 hover:border-gray-300 dark:hover:border-zinc-600/60 hover:text-gray-700 dark:hover:text-zinc-200"
                      }`}
                    >
                      {LANGUAGE_LABELS[lang]}
                    </button>
                  ))}
                </div>
              </div>

              {/* Test Cases Panel */}
              <div className="rounded-xl border border-gray-200 dark:border-zinc-800/60 bg-gray-50 dark:bg-zinc-950/40 p-3">
                <div className="flex items-center gap-2 mb-2">
                  <ListChecks className="w-3.5 h-3.5 text-cyan-500 dark:text-cyan-400" />
                  <span className="text-[11px] font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    {FIXED_QUESTIONS[selectedQuestion].title} — 5 Test Cases
                  </span>
                  {testCaseResults && (
                    <span className="ml-auto text-[11px] font-semibold text-emerald-600 dark:text-emerald-400">
                      {testCaseResults.filter(r => r.passed).length}/5 passed
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-gray-400 dark:text-zinc-500 mb-2.5">
                  {FIXED_QUESTIONS[selectedQuestion].description}
                </p>
                <div className="space-y-1.5">
                  {FIXED_QUESTIONS[selectedQuestion].testCases.map((tc, idx) => {
                    const res = testCaseResults?.find(r => r.test_case_id === tc.id);
                    return (
                      <div
                        key={tc.id}
                        className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-mono transition-colors ${
                          res
                            ? res.passed
                              ? "bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20"
                              : "bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20"
                            : "bg-white dark:bg-zinc-900/30 border border-gray-200/60 dark:border-zinc-800/40"
                        }`}
                      >
                        {res ? (
                          res.passed
                            ? <CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
                            : <XCircle className="w-3 h-3 text-red-500 dark:text-red-400 flex-shrink-0" />
                        ) : (
                          <span className="w-3 h-3 rounded-full border border-gray-300 dark:border-zinc-700 flex-shrink-0 flex items-center justify-center text-[8px] text-gray-400 dark:text-zinc-600">{idx + 1}</span>
                        )}
                        <span className="text-gray-400 dark:text-zinc-500 flex-shrink-0">Case {idx + 1}:</span>
                        <span className="text-gray-600 dark:text-zinc-300 truncate max-w-[120px]">{tc.input.replace('\n', ' → ')}</span>
                        <span className="text-gray-300 dark:text-zinc-700">→</span>
                        <span className="text-cyan-600 dark:text-cyan-400 flex-shrink-0">{tc.expected_output}</span>
                        {res && !res.passed && res.actual_output && (
                          <span className="text-red-500 dark:text-red-400 flex-shrink-0 ml-auto">got: {res.actual_output}</span>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* Text area input */}
          <div className="p-4">
            <textarea
              ref={textareaRef}
              value={inputData}
              onChange={(e) => setInputData(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder={inputMode === "code" ? "" : placeholders[inputMode]}
              rows={inputMode === "code" ? 10 : 8}
              className={`w-full bg-white dark:bg-zinc-950/60 border border-gray-200 dark:border-zinc-800/60 rounded-xl p-4 text-sm text-gray-800 dark:text-zinc-200 placeholder-gray-400 dark:placeholder-zinc-600 resize-none focus:outline-none focus:ring-1 focus:ring-violet-500/40 focus:border-violet-500/40 transition-all ${
                inputMode === "code" ? "font-mono" : "font-sans"
              }`}
              id="evaluation-input"
            />
          </div>

          {/* Submit bar */}
          <div className="flex items-center justify-between px-4 pb-4">
            <span className="text-xs text-gray-400 dark:text-zinc-600">
              {inputData.length > 0 ? `${inputData.length} characters` : ""}
              <span className="ml-2 hidden sm:inline">Ctrl+Enter to evaluate</span>
            </span>
            <button
              onClick={handleEvaluate}
              disabled={!inputData.trim() || isLoading}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-gradient-to-r from-violet-600 to-violet-500 text-white text-sm font-semibold shadow-lg shadow-violet-500/20 hover:shadow-violet-500/30 hover:from-violet-500 hover:to-violet-400 disabled:opacity-40 disabled:cursor-not-allowed transition-all duration-200 cursor-pointer"
              id="evaluate-button"
            >
              {isLoading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Evaluating…
                </>
              ) : (
                <>
                  <Send className="w-4 h-4" />
                  Evaluate
                </>
              )}
            </button>
          </div>
        </motion.div>

        {/* Error Banner */}
        <AnimatePresence>
          {evaluationError && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 flex items-start gap-3 px-5 py-4 rounded-xl bg-red-500/10 border border-red-500/30 text-red-400 text-sm"
            >
              <AlertTriangle className="w-4 h-4 mt-0.5 flex-shrink-0" />
              <span>{evaluationError}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Loading Steps Indicator */}
        <AnimatePresence>
          {isLoading && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="mt-6 flex items-center justify-center"
            >
              <div className="inline-flex items-center gap-3 px-5 py-3 rounded-xl bg-gray-100/80 dark:bg-zinc-900/80 border border-gray-200/60 dark:border-zinc-800/60 backdrop-blur-lg">
                <Loader2 className="w-4 h-4 animate-spin text-violet-500 dark:text-violet-400" />
                <span className="text-sm text-gray-600 dark:text-zinc-300">
                  {stepLabels[currentStep] || "Processing…"}
                </span>
                <div className="flex gap-1 ml-2">
                  {[1, 2, 3, 8].map((step) => (
                    <div
                      key={step}
                      className={`w-2 h-2 rounded-full transition-all duration-300 ${
                        currentStep >= step
                          ? "bg-violet-500 scale-110"
                          : "bg-gray-300 dark:bg-zinc-700"
                      }`}
                    />
                  ))}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <AnimatePresence>
          {result && (
            <motion.div
              key="results"
              ref={resultRef}
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.5 }}
              className="mt-8 space-y-6"
            >
              {/* Final Score Hero Card */}
              <div className="rounded-2xl border border-gray-200 dark:border-zinc-800/80 bg-gradient-to-br from-gray-50 via-white to-gray-100 dark:from-zinc-900/90 dark:via-zinc-900/80 dark:to-zinc-950/90 backdrop-blur-xl p-8 shadow-xl dark:shadow-2xl dark:shadow-black/40 text-center relative overflow-hidden">
                {/* Glowing ring */}
                <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                  <div className="w-72 h-72 rounded-full bg-violet-500/5 blur-3xl" />
                </div>

                <div className="relative">
                  <motion.div
                    initial={{ opacity: 0, scale: 0.5 }}
                    animate={{ opacity: 1, scale: 1 }}
                    transition={{ delay: 0.3, type: "spring", stiffness: 200 }}
                  >
                    <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-gray-200/60 dark:bg-zinc-800/60 text-xs font-medium text-gray-500 dark:text-zinc-400 mb-4 border border-gray-300/40 dark:border-zinc-700/40">
                      <Sparkles className="w-3 h-3 text-violet-500 dark:text-violet-400" />
                      Final Score
                    </div>
                    <div className="text-7xl sm:text-8xl font-black bg-gradient-to-br from-black via-violet-700 to-violet-500 dark:from-white dark:via-violet-200 dark:to-violet-400 bg-clip-text text-transparent leading-none">
                      {(result.final_score * 100).toFixed(1)}
                    </div>
                    <div className="text-gray-500 dark:text-zinc-500 text-sm mt-2">out of 100</div>
                  </motion.div>

                  {/* Confidence + Conflict badges */}
                  <div className="flex items-center justify-center gap-3 mt-6 flex-wrap">
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.8 }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-cyan-100 border border-cyan-200 text-cyan-600 dark:bg-cyan-400/10 dark:border-cyan-400/20 dark:text-cyan-400 text-xs font-medium"
                    >
                      <Shield className="w-3.5 h-3.5" />
                      {(result.confidence * 100).toFixed(1)}% Confidence
                    </motion.div>
                    <ConflictBadge conflict={result.conflict} />
                    <motion.div
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.9 }}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-gray-200/60 dark:bg-zinc-800/60 border border-gray-300/40 dark:border-zinc-700/40 text-gray-500 dark:text-zinc-400 text-xs font-medium"
                    >
                      <BarChart3 className="w-3.5 h-3.5" />
                      {result.input_type.replace("_", " ")}
                    </motion.div>
                  </div>
                </div>
              </div>

              {/* Three Score Gauges */}
              <div className="rounded-2xl border border-gray-200 dark:border-zinc-800/80 bg-gray-50/80 dark:bg-zinc-900/60 backdrop-blur-xl p-8 shadow-xl dark:shadow-2xl dark:shadow-black/40">
                <div className="flex items-center gap-2 mb-6">
                  <TrendingUp className="w-4 h-4 text-gray-400 dark:text-zinc-500" />
                  <h2 className="text-sm font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    Evaluator Scores
                  </h2>
                </div>
                <div className="flex justify-around flex-wrap gap-6">
                  <RadialGauge
                    score={result.scores.auto}
                    label="Auto (Correctness)"
                    icon={Shield}
                    color="#22d3ee"
                    delay={0}
                  />
                  <RadialGauge
                    score={result.scores.ai}
                    label="AI (Depth)"
                    icon={Brain}
                    color="#8b5cf6"
                    delay={0.15}
                  />
                  <RadialGauge
                    score={result.scores.human}
                    label="Human (Readability)"
                    icon={Eye}
                    color="#f59e0b"
                    delay={0.3}
                  />
                </div>

                <div className="mt-8">
                  <WeightBar weights={result.weights} />
                </div>
              </div>

              {/* Analysis Card */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 1.5 }}
                className="rounded-2xl border border-gray-200 dark:border-zinc-800/80 bg-gray-50/80 dark:bg-zinc-900/60 backdrop-blur-xl p-6 shadow-xl dark:shadow-2xl dark:shadow-black/40"
              >
                <div className="flex items-center gap-2 mb-4">
                  <Lightbulb className="w-4 h-4 text-amber-500 dark:text-amber-400" />
                  <h2 className="text-sm font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                    Analysis
                  </h2>
                </div>
                <div className="space-y-3">
                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.6 }}
                    className="flex flex-col gap-2 text-sm text-gray-700 dark:text-zinc-300 mb-4"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-cyan-100 dark:bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 flex items-center justify-center text-[12px] font-bold border border-cyan-200 dark:border-cyan-500/20">
                        1
                      </span>
                      <h3 className="font-semibold text-cyan-600 dark:text-cyan-400">Autograder — Test Case Results</h3>
                    </div>
                    <div className="ml-8 space-y-2">
                      <div className="text-gray-500 dark:text-zinc-400 bg-gray-100 dark:bg-black/20 p-3 rounded-lg border border-gray-200/50 dark:border-white/5">
                        <span className="font-medium text-black dark:text-white">{(result.scores.auto * 100).toFixed(0)} / 100</span>
                        {" "}— {result.feedback?.auto.verdict || "Evaluated correctly."}
                      </div>
                      {testCaseResults && (
                        <div className="space-y-1">
                          {testCaseResults.map((tc, idx) => (
                            <div key={tc.test_case_id} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-lg text-[11px] font-mono ${
                              tc.passed
                                ? "bg-emerald-50 dark:bg-emerald-500/10 border border-emerald-200 dark:border-emerald-500/20"
                                : "bg-red-50 dark:bg-red-500/10 border border-red-200 dark:border-red-500/20"
                            }`}>
                              {tc.passed
                                ? <CheckCircle2 className="w-3 h-3 text-emerald-500 dark:text-emerald-400 flex-shrink-0" />
                                : <XCircle className="w-3 h-3 text-red-500 dark:text-red-400 flex-shrink-0" />
                              }
                              <span className="text-gray-400 dark:text-zinc-500">Case {idx + 1}</span>
                              <span className={tc.passed ? "text-emerald-600 dark:text-emerald-400" : "text-red-500 dark:text-red-400"}>
                                {tc.passed ? "PASSED" : tc.status}
                              </span>
                              {!tc.passed && tc.actual_output && (
                                <span className="text-gray-400 dark:text-zinc-500 ml-auto">
                                  expected <span className="text-cyan-600 dark:text-cyan-400">{tc.expected_output}</span>
                                  {" · "}got <span className="text-red-500 dark:text-red-400">{tc.actual_output}</span>
                                </span>
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.75 }}
                    className="flex flex-col gap-2 text-sm text-gray-700 dark:text-zinc-300 mb-4"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-violet-100 dark:bg-violet-500/10 text-violet-600 dark:text-violet-400 flex items-center justify-center text-[12px] font-bold border border-violet-200 dark:border-violet-500/20">
                        2
                      </span>
                      <h3 className="font-semibold text-violet-600 dark:text-violet-400">AI Feedback</h3>
                    </div>
                    <div className="ml-8 text-gray-500 dark:text-zinc-400 bg-gray-100 dark:bg-black/20 p-3 rounded-lg border border-gray-200/50 dark:border-white/5 space-y-2">
                      <p className="font-medium text-black dark:text-white">{result.feedback?.ai.verdict}</p>
                      {result.feedback?.ai.issues && result.feedback.ai.issues.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 mt-2 text-gray-500 dark:text-zinc-400">
                          {result.feedback.ai.issues.map((issue, idx) => (
                            <li key={idx}>{issue}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </motion.div>

                  <motion.div
                    initial={{ opacity: 0, x: -10 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.9 }}
                    className="flex flex-col gap-2 text-sm text-gray-700 dark:text-zinc-300"
                  >
                    <div className="flex items-center gap-2">
                      <span className="flex-shrink-0 w-6 h-6 rounded-full bg-amber-100 dark:bg-amber-500/10 text-amber-600 dark:text-amber-400 flex items-center justify-center text-[12px] font-bold border border-amber-200 dark:border-amber-500/20">
                        3
                      </span>
                      <h3 className="font-semibold text-amber-600 dark:text-amber-400">Human Feedback</h3>
                    </div>
                    <div className="ml-8 text-gray-500 dark:text-zinc-400 bg-gray-100 dark:bg-black/20 p-3 rounded-lg border border-gray-200/50 dark:border-white/5 space-y-2">
                      <p className="font-medium text-black dark:text-white">{result.feedback?.human.verdict}</p>
                      {result.feedback?.human.issues && result.feedback.human.issues.length > 0 && (
                        <ul className="list-disc pl-4 space-y-1 mt-2 text-gray-500 dark:text-zinc-400">
                          {result.feedback.human.issues.map((issue, idx) => (
                            <li key={idx}>{issue}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  </motion.div>
                </div>
              </motion.div>

              {/* Explainable AI Feedback */}
              {result.feedback && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 1.8 }}
                  className="rounded-2xl border border-gray-200 dark:border-zinc-800/80 bg-gray-50/80 dark:bg-zinc-900/60 backdrop-blur-xl p-6 shadow-xl dark:shadow-2xl dark:shadow-black/40"
                >
                  <div className="flex items-center gap-2 mb-5">
                    <MessageSquareWarning className="w-4 h-4 text-rose-500 dark:text-rose-400" />
                    <h2 className="text-sm font-semibold text-gray-500 dark:text-zinc-400 uppercase tracking-wider">
                      Explainable AI — What to Fix
                    </h2>
                  </div>
                  <div className="space-y-5">
                    {/* Auto (Correctness) Feedback */}
                    {(() => {
                      const fb = result.feedback!.auto;
                      const hasIssues = fb.issues && fb.issues.length > 0;
                      return (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 1.9 }}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`w-2 h-2 rounded-full ${hasIssues ? 'bg-red-400' : 'bg-emerald-400'}`} />
                            <span className="text-xs font-semibold text-cyan-600 dark:text-cyan-400 uppercase tracking-wider">Correctness</span>
                            <span className="text-xs text-gray-500 dark:text-zinc-500">— {fb.verdict}</span>
                          </div>
                          {hasIssues ? (
                            <div className="ml-4 space-y-1.5">
                              {fb.issues.map((issue, i) => (
                                <div key={i} className="flex items-start gap-2 text-sm">
                                  <Bug className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-red-500 dark:text-red-400" />
                                  <span className="text-gray-600 dark:text-zinc-300">{issue}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="ml-4 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400/80">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>No correctness issues found</span>
                            </div>
                          )}
                        </motion.div>
                      );
                    })()}

                    <div className="border-t border-gray-200 dark:border-zinc-800/40" />

                    {/* AI (Depth) Feedback */}
                    {(() => {
                      const fb = result.feedback!.ai;
                      const hasIssues = fb.issues && fb.issues.length > 0;
                      return (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 2.0 }}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`w-2 h-2 rounded-full ${hasIssues ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                            <span className="text-xs font-semibold text-violet-600 dark:text-violet-400 uppercase tracking-wider">Depth & Quality</span>
                            <span className="text-xs text-gray-500 dark:text-zinc-500">— {fb.verdict}</span>
                          </div>
                          {hasIssues ? (
                            <div className="ml-4 space-y-1.5">
                              {fb.issues.map((issue, i) => (
                                <div key={i} className="flex items-start gap-2 text-sm">
                                  <CircleAlert className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-amber-500 dark:text-amber-400" />
                                  <span className="text-gray-600 dark:text-zinc-300">{issue}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="ml-4 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400/80">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Excellent depth and quality</span>
                            </div>
                          )}
                        </motion.div>
                      );
                    })()}

                    <div className="border-t border-gray-200 dark:border-zinc-800/40" />

                    {/* Human (Readability) Feedback */}
                    {(() => {
                      const fb = result.feedback!.human;
                      const hasIssues = fb.issues && fb.issues.length > 0;
                      return (
                        <motion.div
                          initial={{ opacity: 0, x: -10 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: 2.1 }}
                        >
                          <div className="flex items-center gap-2 mb-2">
                            <div className={`w-2 h-2 rounded-full ${hasIssues ? 'bg-amber-400' : 'bg-emerald-400'}`} />
                            <span className="text-xs font-semibold text-amber-600 dark:text-amber-400 uppercase tracking-wider">Readability & Style</span>
                            <span className="text-xs text-gray-500 dark:text-zinc-500">— {fb.verdict}</span>
                          </div>
                          {hasIssues ? (
                            <div className="ml-4 space-y-1.5">
                              {fb.issues.map((issue, i) => (
                                <div key={i} className="flex items-start gap-2 text-sm">
                                  <CircleAlert className="w-3.5 h-3.5 mt-0.5 flex-shrink-0 text-amber-500 dark:text-amber-400" />
                                  <span className="text-gray-600 dark:text-zinc-300">{issue}</span>
                                </div>
                              ))}
                            </div>
                          ) : (
                            <div className="ml-4 flex items-center gap-2 text-sm text-emerald-600 dark:text-emerald-400/80">
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              <span>Clean and readable</span>
                            </div>
                          )}
                        </motion.div>
                      );
                    })()}
                  </div>
                </motion.div>
              )}

              {/* Raw JSON */}
              <motion.details
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 2.0 }}
                className="rounded-2xl border border-gray-200 dark:border-zinc-800/80 bg-gray-50/80 dark:bg-zinc-900/60 backdrop-blur-xl overflow-hidden shadow-xl dark:shadow-2xl dark:shadow-black/40 group"
              >
                <summary className="px-6 py-4 cursor-pointer text-sm text-gray-500 dark:text-zinc-500 hover:text-gray-700 dark:hover:text-zinc-300 transition-colors flex items-center gap-2">
                  <Code2 className="w-4 h-4" />
                  View Raw JSON Response
                </summary>
                <pre className="px-6 pb-6 text-xs text-gray-500 dark:text-zinc-400 overflow-x-auto font-mono leading-relaxed">
                  {JSON.stringify(result, null, 2)}
                </pre>
              </motion.details>
            </motion.div>
          )}
        </AnimatePresence>

        {/* History Section */}
        {history.length > 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3 }}
            className="mt-10"
          >
            <button
              onClick={() => setShowHistory(!showHistory)}
              className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-zinc-500 hover:text-gray-700 dark:hover:text-zinc-300 transition-colors mb-4 cursor-pointer"
              id="toggle-history"
            >
              <History className="w-4 h-4" />
              Evaluation History ({history.length})
              {showHistory ? (
                <ChevronUp className="w-4 h-4" />
              ) : (
                <ChevronDown className="w-4 h-4" />
              )}
            </button>

            <AnimatePresence>
              {showHistory && (
                <motion.div
                  initial={{ opacity: 0, height: 0 }}
                  animate={{ opacity: 1, height: "auto" }}
                  exit={{ opacity: 0, height: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-2 overflow-hidden"
                >
                  {history.map((item) => (
                    <div
                      key={item.id}
                      className="rounded-xl border border-gray-200 dark:border-zinc-800/60 bg-white dark:bg-zinc-900/40 backdrop-blur overflow-hidden"
                    >
                      <button
                        onClick={() =>
                          setExpandedHistoryId(
                            expandedHistoryId === item.id ? null : item.id
                          )
                        }
                        className="w-full flex items-center justify-between px-4 py-3 text-left hover:bg-gray-50 dark:hover:bg-zinc-800/30 transition-colors cursor-pointer"
                      >
                        <div className="flex items-center gap-3">
                          <div
                            className={`w-2 h-2 rounded-full ${
                              item.final_score >= 0.7
                                ? "bg-emerald-400"
                                : item.final_score >= 0.4
                                ? "bg-amber-400"
                                : "bg-red-400"
                            }`}
                          />
                          <span className="text-sm text-gray-700 dark:text-zinc-300 font-medium">
                            {(item.final_score * 100).toFixed(1)}
                          </span>
                          <span className="text-xs px-2 py-0.5 rounded-full bg-gray-200 dark:bg-zinc-800/80 text-gray-500 dark:text-zinc-500 border border-gray-300/40 dark:border-zinc-700/40">
                            {item.input_type.replace("_", " ")}
                          </span>
                          <span className="text-xs text-gray-400 dark:text-zinc-600 truncate max-w-[300px] hidden sm:inline">
                            {item.input_data}
                          </span>
                        </div>
                        <div className="flex items-center gap-3">
                          <span className="text-xs text-gray-400 dark:text-zinc-600">
                            <Clock className="w-3 h-3 inline mr-1" />
                            {new Date(item.created_at).toLocaleDateString()}
                          </span>
                          {expandedHistoryId === item.id ? (
                            <ChevronUp className="w-4 h-4 text-gray-400 dark:text-zinc-600" />
                          ) : (
                            <ChevronDown className="w-4 h-4 text-gray-400 dark:text-zinc-600" />
                          )}
                        </div>
                      </button>

                      <AnimatePresence>
                        {expandedHistoryId === item.id && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: "auto" }}
                            exit={{ opacity: 0, height: 0 }}
                            className="border-t border-gray-200 dark:border-zinc-800/40 px-4 py-4"
                          >
                            <div className="grid grid-cols-3 gap-4 text-center mb-4">
                              <div>
                                <div className="text-lg font-bold text-cyan-500 dark:text-cyan-400">
                                  {(item.auto_score * 100).toFixed(0)}
                                </div>
                                <div className="text-[11px] text-gray-500 dark:text-zinc-500">
                                  Auto
                                </div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-violet-500 dark:text-violet-400">
                                  {(item.ai_score * 100).toFixed(0)}
                                </div>
                                <div className="text-[11px] text-gray-500 dark:text-zinc-500">
                                  AI
                                </div>
                              </div>
                              <div>
                                <div className="text-lg font-bold text-amber-500 dark:text-amber-400">
                                  {(item.human_score * 100).toFixed(0)}
                                </div>
                                <div className="text-[11px] text-gray-500 dark:text-zinc-500">
                                  Human
                                </div>
                              </div>
                            </div>
                            <div className="text-xs text-gray-500 dark:text-zinc-500 bg-gray-100 dark:bg-zinc-950/40 rounded-lg p-3 font-mono break-all max-h-32 overflow-y-auto">
                              {item.input_data}
                            </div>
                            {item.explanation && (
                              <div className="mt-3 space-y-1">
                                {item.explanation.map((exp: string, i: number) => (
                                  <div
                                    key={i}
                                    className="text-xs text-gray-500 dark:text-zinc-400 flex items-start gap-2"
                                  >
                                    <span className="text-violet-500">•</span>
                                    {exp}
                                  </div>
                                ))}
                              </div>
                            )}
                          </motion.div>
                        )}
                      </AnimatePresence>
                    </div>
                  ))}
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        )}
      </div>
    </div>
  );
}
