import React, { useId } from "react";
import { GraduationCap } from "lucide-react";

export interface ConvocationLoaderProps {
  mode?: "fullscreen" | "inline";
  message?: string;
  subMessage?: string;
  className?: string;
}

const ConvocationLoader: React.FC<ConvocationLoaderProps> = ({
  mode = "fullscreen",
  message = "Preparing Your Convocation",
  subMessage = "Please wait...",
  className = "",
}) => {
  const gradientId = useId();
  const isFullscreen = mode === "fullscreen";

  return (
    <div
      role="status"
      aria-live="polite"
      aria-busy="true"
      className={`flex flex-col items-center justify-center px-4 text-center ${
        isFullscreen
          ? "fixed inset-0 z-50 min-h-dvh w-full overflow-hidden bg-gradient-to-br from-[#071426] via-[#0A192E] to-[#102A4C] py-8 text-white"
          : "w-full min-h-[240px] py-8 sm:min-h-[280px] sm:py-12 text-[#0A192E]"
      } ${className}`}
    >
      <div className="relative flex flex-col items-center">
        <div className="relative flex h-24 w-24 items-center justify-center sm:h-28 sm:w-28">
          <div
            className={`absolute inset-0 rounded-full border ${
              isFullscreen
                ? "border-white/15 bg-white/[0.03]"
                : "border-[#0A192E]/10 bg-[#0A192E]/[0.03]"
            }`}
          />

          <svg
            className="convocation-ring-spin absolute inset-0 h-full w-full"
            viewBox="0 0 100 100"
            aria-hidden="true"
          >
            <defs>
              <linearGradient
                id={gradientId}
                x1="0%"
                y1="0%"
                x2="100%"
                y2="100%"
              >
                <stop offset="0%" stopColor="#F5D061" />
                <stop offset="100%" stopColor="#C69214" />
              </linearGradient>
            </defs>
            <circle
              cx="50"
              cy="50"
              r="46"
              fill="none"
              stroke={`url(#${gradientId})`}
              strokeWidth="3"
              strokeLinecap="round"
              strokeDasharray="92 200"
            />
          </svg>

          <div
            className={`relative flex h-16 w-16 items-center justify-center rounded-full border shadow-sm sm:h-20 sm:w-20 ${
              isFullscreen
                ? "border-[#D4AF37]/35 bg-[#102A4C]/90 text-white"
                : "border-[#D4AF37]/50 bg-[#0A192E] text-white"
            }`}
          >
            <GraduationCap
              className="convocation-cap-float h-8 w-8 text-[#F5D061] sm:h-10 sm:w-10"
              strokeWidth={1.75}
              aria-hidden="true"
            />
          </div>
        </div>

        <h2
          className={`mt-6 max-w-xs text-base font-semibold tracking-tight sm:max-w-sm sm:text-xl ${
            isFullscreen ? "text-white" : "text-[#0A192E]"
          }`}
        >
          {message}
        </h2>

        <p
          className={`mt-1.5 text-xs font-normal sm:text-sm ${
            isFullscreen ? "text-white/70" : "text-[#0A192E]/65"
          }`}
        >
          {subMessage}
        </p>

        <div
          className={`mt-5 h-1 w-36 overflow-hidden rounded-full sm:w-44 ${
            isFullscreen ? "bg-white/15" : "bg-[#0A192E]/10"
          }`}
          aria-hidden="true"
        >
          <div className="convocation-progress-bar h-full w-2/5 rounded-full bg-gradient-to-r from-[#C69214] via-[#F5D061] to-[#C69214]" />
        </div>
      </div>
    </div>
  );
};

export default ConvocationLoader;
