"use client";

import React from "react";
import TafeJourneyLoader from "./TafeJourneyLoader";

export interface EduLoaderProps {
  fullScreen?: boolean;
  message?: string;
  subMessage?: string;
  duration?: number;
  onFinish?: () => void;
}

export default function EduLoader({
  fullScreen = true,
  message,
  subMessage,
  duration = 2800,
  onFinish,
}: EduLoaderProps) {
  return (
    <TafeJourneyLoader
      fullScreen={fullScreen}
      message={message}
      subMessage={subMessage}
      duration={duration}
      onFinish={onFinish}
    />
  );
}
