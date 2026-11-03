"use client";

import React from "react";
import TafeJourneyLoader from "./TafeJourneyLoader";

export interface BubtMorphLoaderProps {
  size?: "sm" | "md" | "lg" | "xl";
  fullScreen?: boolean;
  message?: string;
  subMessage?: string;
  progress?: number;
  className?: string;
}

export default function BubtMorphLoader({
  fullScreen = false,
  message,
  subMessage,
  className = "",
}: BubtMorphLoaderProps) {
  return (
    <TafeJourneyLoader
      fullScreen={fullScreen}
      message={message}
      subMessage={subMessage}
      className={className}
    />
  );
}
