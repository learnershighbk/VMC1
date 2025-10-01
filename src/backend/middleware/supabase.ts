import { createMiddleware } from 'hono/factory';
import { createServerClient } from '@supabase/ssr';
import { createClient } from '@supabase/supabase-js';
import { getCookie, setCookie } from 'hono/cookie';
import {
  contextKeys,
  type AppEnv,
} from '@/backend/hono/context';

export const withSupabase = () =>
  createMiddleware<AppEnv>(async (c, next) => {
    const config = c.get(
      contextKeys.config,
    ) as AppEnv['Variables']['config'] | undefined;

    if (!config) {
      throw new Error('Application configuration is not available.');
    }

    // Create a Supabase client with cookie support for SSR
    const client = createServerClient(
      config.supabase.url,
      config.supabase.anonKey,
      {
        cookies: {
          getAll() {
            // Get all cookies from Hono context
            const cookieHeader = c.req.header('cookie') || '';
            return cookieHeader.split(';').map(cookie => {
              const [name, ...rest] = cookie.trim().split('=');
              return {
                name: name || '',
                value: rest.join('=') || ''
              };
            }).filter(c => c.name);
          },
          setAll(cookiesToSet) {
            // Set cookies in Hono response
            cookiesToSet.forEach(({ name, value, options }) => {
              setCookie(c, name, value, {
                ...options,
                sameSite: options?.sameSite === true ? 'strict' : (options?.sameSite === false ? 'lax' : options?.sameSite),
              } as any);
            });
          },
        },
      }
    );

    c.set(contextKeys.supabase, client);

    // Create admin client with service role key for admin operations
    const adminClient = createClient(
      config.supabase.url,
      config.supabase.serviceRoleKey,
      {
        auth: {
          persistSession: false,
          autoRefreshToken: false,
        },
      }
    );

    c.set(contextKeys.adminSupabase, adminClient);

    await next();
  });
