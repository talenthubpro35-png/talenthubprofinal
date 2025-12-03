import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Sparkles, Copy, Check, RefreshCw } from "lucide-react";

interface Question {
  id: string;
  question: string;
  category: "technical" | "behavioral" | "situational";
  difficulty: "easy" | "medium" | "hard";
}

interface InterviewQuestionsProps {
  jobTitle: string;
  questions: Question[];
  onGenerateMore?: () => void;
  isGenerating?: boolean;
}

const difficultyColors = {
  easy: "bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-200",
  medium: "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-200",
  hard: "bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-200",
};

const categoryColors = {
  technical: "bg-blue-100 text-blue-800 dark:bg-blue-900/50 dark:text-blue-200",
  behavioral: "bg-purple-100 text-purple-800 dark:bg-purple-900/50 dark:text-purple-200",
  situational: "bg-orange-100 text-orange-800 dark:bg-orange-900/50 dark:text-orange-200",
};

export function InterviewQuestions({
  jobTitle,
  questions,
  onGenerateMore,
  isGenerating,
}: InterviewQuestionsProps) {
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const copyToClipboard = (question: string, id: string) => {
    navigator.clipboard.writeText(question);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between gap-4 space-y-0">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            <CardTitle className="text-lg">AI Interview Questions</CardTitle>
          </div>
          <p className="text-sm text-muted-foreground">
            Generated for: {jobTitle}
          </p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={onGenerateMore}
          disabled={isGenerating}
          data-testid="button-generate-questions"
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isGenerating ? 'animate-spin' : ''}`} />
          Generate More
        </Button>
      </CardHeader>
      <CardContent className="space-y-4">
        {questions.map((q, index) => (
          <div
            key={q.id}
            className="group rounded-lg border p-4 hover-elevate"
            data-testid={`card-question-${q.id}`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <span className="text-sm font-medium text-muted-foreground">
                    Q{index + 1}
                  </span>
                  <Badge className={categoryColors[q.category]} variant="secondary">
                    {q.category}
                  </Badge>
                  <Badge className={difficultyColors[q.difficulty]} variant="secondary">
                    {q.difficulty}
                  </Badge>
                </div>
                <p className="text-sm">{q.question}</p>
              </div>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => copyToClipboard(q.question, q.id)}
                className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity"
                data-testid={`button-copy-question-${q.id}`}
              >
                {copiedId === q.id ? (
                  <Check className="h-4 w-4 text-green-600" />
                ) : (
                  <Copy className="h-4 w-4" />
                )}
              </Button>
            </div>
          </div>
        ))}
      </CardContent>
    </Card>
  );
}
