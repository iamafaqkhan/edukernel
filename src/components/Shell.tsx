"use client";

import { useState, useCallback } from "react";

import { ModeSidebar } from "./ModeSidebar";

interface ShellProps {
  children: React.ReactNode;
}

export function Shell({ children }: ShellProps) {
  // Local state for sidebar collapse
  const [isCollapsed, setIsCollapsed] = useState(false);

  // Toggle handler with useCallback for stable reference
  const handleToggle = useCallback(() => {
    console.log("[Shell] Toggling sidebar, current state:", isCollapsed);
    setIsCollapsed((prev) => !prev);
  }, [isCollapsed]);

  return (
    <div className="flex h-screen w-full overflow-hidden">
      {/* Sidebar - Takes space in flex layout */}
      <div className="flex-shrink-0">
        <ModeSidebar isCollapsed={isCollapsed} onToggle={handleToggle} />
      </div>

      {/* Main Content - Fills remaining space */}
      <main className="relative flex-1 overflow-hidden">
        {children}
      </main>
    </div>
  );
}
