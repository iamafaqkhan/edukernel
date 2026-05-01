import { NextResponse } from "next/server";
import { supabase } from "@/lib/supabase";

export const runtime = "edge";

interface HealthCheckResponse {
  status: "healthy" | "degraded" | "unhealthy";
  timestamp: string;
  version: string;
  checks: {
    database: {
      status: "ok" | "error";
      latency: number;
      message?: string;
    };
    gemini?: {
      status: "ok" | "error";
      message?: string;
    };
  };
}

export async function GET(): Promise<NextResponse<HealthCheckResponse>> {
  const checks: HealthCheckResponse["checks"] = {
    database: {
      status: "error",
      latency: 0,
    },
  };

  // Test Supabase connection
  const dbStart = Date.now();
  try {
    if (supabase) {
      const { error } = await supabase.from("user_sessions").select("count").limit(1);
      checks.database.latency = Date.now() - dbStart;
      checks.database.status = error ? "error" : "ok";
      if (error) {
        checks.database.message = error.message;
      }
    } else {
      checks.database.message = "Supabase not configured";
    }
  } catch (error) {
    checks.database.latency = Date.now() - dbStart;
    checks.database.message = error instanceof Error ? error.message : "Unknown error";
  }

  // Check Gemini configuration
  const geminiKey = process.env.GEMINI_API_KEY;
  checks.gemini = {
    status: geminiKey ? "ok" : "error",
    message: geminiKey ? undefined : "GEMINI_API_KEY not configured",
  };

  // Determine overall status
  const hasErrors = Object.values(checks).some((check) => check.status === "error");
  const allOk = Object.values(checks).every((check) => check.status === "ok");

  const status: HealthCheckResponse["status"] = hasErrors ? "unhealthy" : allOk ? "healthy" : "degraded";

  const response: HealthCheckResponse = {
    status,
    timestamp: new Date().toISOString(),
    version: "1.0.0",
    checks,
  };

  const statusCode = status === "healthy" ? 200 : status === "degraded" ? 200 : 503;

  return NextResponse.json(response, { status: statusCode });
}
