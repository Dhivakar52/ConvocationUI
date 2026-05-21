import React from "react";

interface CircleLoaderProps {
  size?: "sm" | "md" | "lg";
  color?: "white";
  className?: string;
}

const CircleLoader: React.FC<CircleLoaderProps> = ({
  size = "md",
  color = "white",
  className = "",
}) => {
  const sizeClasses = {
    sm: "w-4 h-4 border-2",
    md: "w-8 h-8 border-3",
    lg: "w-12 h-12 border-4",
  };

  return (
    <div
      className={`
        ${sizeClasses[size]}
        ${color}
        rounded-full
        border-${color}
        border-t-transparent
        animate-spin
        ${className}
      `}
      role="status"
      aria-label="loading"
    />
  );
};

export default CircleLoader;
