import "server-only";

import { createServerClient } from "@supabase/ssr";
import { cookies } from "next/headers";

export async function createClient() {
  const cookieStore = await cookies();

  // Handle placeholder URLs gracefully for development
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')
    ? 'https://test-project.supabase.co'
    : process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.includes('placeholder')
    ? 'test-service-role-key'
    : process.env.SUPABASE_SERVICE_ROLE_KEY!;

  return createServerClient(
    supabaseUrl,
    serviceRoleKey,
    {
      cookies: {
        getAll() {
          return cookieStore.getAll();
        },
        setAll(cookiesToSet) {
          try {
            cookiesToSet.forEach(({ name, value, options }) =>
              cookieStore.set(name, value, options)
            );
          } catch {
            // The `setAll` method was called from a Server Component.
            // This can be ignored if you have middleware refreshing
            // user sessions.
          }
        },
      },
    }
  );
}

export async function createPureClient() {
  // Handle placeholder URLs gracefully for development
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL?.includes('placeholder')
    ? 'https://test-project.supabase.co'
    : process.env.NEXT_PUBLIC_SUPABASE_URL!;

  const serviceRoleKey = process.env.SUPABASE_SERVICE_ROLE_KEY?.includes('placeholder')
    ? 'test-service-role-key'
    : process.env.SUPABASE_SERVICE_ROLE_KEY!;

  return createServerClient(
    supabaseUrl,
    serviceRoleKey,
    {
      cookies: {
        getAll() {
          return [];
        },
        setAll() {},
      },
    }
  );
}
