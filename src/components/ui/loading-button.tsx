"use client";
import * as React from "react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export function LoadingButton({
  loading,
  children,
  className,
  disabled,
  ...props
}: React.ComponentProps<typeof Button> & { loading?: boolean }) {
  return (
    <Button
      {...props}
      disabled={disabled || loading}
      aria-busy={loading ? "true" : "false"}
      className={cn(
        "relative",
        loading && "pointer-events-none opacity-90",
        className
      )}
    >
      <span className={cn(loading && "opacity-0")}>{children}</span>
      {loading && (
        <span
          className="absolute inset-0 flex items-center justify-center"
          aria-hidden="true"
        >
          {/* Minimal monochrome spinner */}
          <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
            <circle
              cx="12"
              cy="12"
              r="10"
              stroke="currentColor"
              strokeWidth="2"
              className="opacity-25"
            />
            <path
              d="M22 12a10 10 0 0 0-10-10"
              stroke="currentColor"
              strokeWidth="2"
              className="opacity-100"
            />
          </svg>
        </span>
      )}
    </Button>
  );
}
