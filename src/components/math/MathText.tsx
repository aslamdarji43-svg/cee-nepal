"use client";

import { useMemo } from "react";
import dynamic from "next/dynamic";
import { formatProseSegment } from "./formatProse";

interface MathTextProps {
  text: string;
  className?: string;
}

const LazyKatexFormulaSpan = dynamic(() => import("./KatexFormulaSpan"), {
  ssr: true,
});

function hasMathDelimiter(input: string): boolean {
  return /(\$\$[\s\S]+?\$\$|\\\[[\s\S]+?\\\]|\$(?:\\.|[^$\n])+?\$|\\\((?:\\.|[^)\n])+?\\\))/.test(
    input
  );
}

export function MathText({ text, className = "" }: MathTextProps) {
  const containsMath = useMemo(() => hasMathDelimiter(text), [text]);
  const plainHtml = useMemo(
    () => (containsMath ? "" : formatProseSegment(text)),
    [containsMath, text]
  );

  if (containsMath) {
    return <LazyKatexFormulaSpan text={text} className={className} />;
  }

  return (
    <span
      className={className}
      dangerouslySetInnerHTML={{ __html: plainHtml }}
    />
  );
}
