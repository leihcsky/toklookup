"use client";

import { trackCopyResult } from "@/lib/analytics/lookup";
import type { ToolType } from "@/lib/analytics/types";
import { useState } from "react";

type CopyButtonProps = {
  value: string;
  label?: string;
  /** When set, fires a non-PII copy_result analytics event. */
  trackTool?: ToolType;
};

export function CopyButton({
  value,
  label = "Copy",
  trackTool,
}: CopyButtonProps) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(true);
      if (trackTool) {
        trackCopyResult(trackTool);
      }
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      setCopied(false);
    }
  }

  return (
    <button
      type="button"
      onClick={copy}
      className="text-xs font-medium text-teal-800 hover:underline"
    >
      {copied ? "Copied" : label}
    </button>
  );
}
