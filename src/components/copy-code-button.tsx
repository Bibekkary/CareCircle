"use client";

import { useState } from "react";
import { Button } from "@/components/ui";

export function CopyCodeButton({ code }: { code: string }) {
  const [copied, setCopied] = useState(false);

  async function copy() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-2">
      <Button type="button" onClick={copy} className="min-w-40">
        {copied ? "Copied" : "Copy code"}
      </Button>
      <p className="text-sm text-slate-600" aria-live="polite">
        {copied
          ? "Join code copied. Share it with your family."
          : "Share this code with your family"}
      </p>
    </div>
  );
}
