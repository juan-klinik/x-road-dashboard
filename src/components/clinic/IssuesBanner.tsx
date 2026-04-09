import { AlertTriangle } from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

interface IssuesBannerProps {
  issues: string[];
}

export function IssuesBanner({ issues }: IssuesBannerProps) {
  if (issues.length === 0) return null;

  return (
    <Alert variant="warning">
      <AlertTriangle className="h-4 w-4" />
      <AlertTitle>{issues.length} incidente(s) detectado(s)</AlertTitle>
      <AlertDescription>
        <ul className="mt-2 list-inside list-disc space-y-1">
          {issues.map((issue, idx) => (
            <li key={idx}>{issue}</li>
          ))}
        </ul>
      </AlertDescription>
    </Alert>
  );
}
