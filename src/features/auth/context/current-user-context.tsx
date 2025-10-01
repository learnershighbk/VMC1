"use client";

import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { useQueryClient } from "@tanstack/react-query";
import { match, P } from "ts-pattern";
import { getSupabaseBrowserClient } from "@/lib/supabase/browser-client";
import type {
  CurrentUserContextValue,
  CurrentUserSnapshot,
} from "../types";

const CurrentUserContext = createContext<CurrentUserContextValue | null>(null);

type CurrentUserProviderProps = {
  children: ReactNode;
  initialState: CurrentUserSnapshot;
};

export const CurrentUserProvider = ({
  children,
  initialState,
}: CurrentUserProviderProps) => {
  const queryClient = useQueryClient();
  const [snapshot, setSnapshot] = useState<CurrentUserSnapshot>(initialState);

  const refresh = useCallback(async () => {
    setSnapshot((prev) => ({ status: "loading", user: prev.user }));

    try {
      const supabase = getSupabaseBrowserClient();
      console.log('🔄 사용자 정보 새로고침 시작');

      const result = await supabase.auth.getUser();

      if (!result.data.user) {
        console.log('❌ 인증된 사용자 없음');
        const fallbackSnapshot: CurrentUserSnapshot = {
          status: "unauthenticated",
          user: null,
        };
        setSnapshot(fallbackSnapshot);
        queryClient.setQueryData(["currentUser"], fallbackSnapshot);
        return;
      }

      console.log('✅ 인증된 사용자 발견:', result.data.user.email);

      // Fetch user profile to get role and name
      const { data: profile, error: profileError } = await supabase
        .from('profiles')
        .select('role, name')
        .eq('id', result.data.user.id)
        .single() as { data: { role: 'influencer' | 'advertiser'; name: string } | null; error: any };

      if (profileError) {
        console.error('❌ 프로필 조회 오류:', profileError);
        // 프로필이 없는 경우는 정상적인 상황일 수 있으므로 에러로 처리하지 않음
        if (profileError.code === 'PGRST116') { // No rows returned
          console.log('ℹ️ 프로필 정보가 없습니다. 온보딩이 필요할 수 있습니다.');
        }

        const fallbackSnapshot: CurrentUserSnapshot = {
          status: "unauthenticated",
          user: null,
        };
        setSnapshot(fallbackSnapshot);
        queryClient.setQueryData(["currentUser"], fallbackSnapshot);
        return;
      }

      if (!profile) {
        console.log('ℹ️ 프로필 정보가 없습니다. 온보딩이 필요할 수 있습니다.');
        const fallbackSnapshot: CurrentUserSnapshot = {
          status: "unauthenticated",
          user: null,
        };
        setSnapshot(fallbackSnapshot);
        queryClient.setQueryData(["currentUser"], fallbackSnapshot);
        return;
      }

      const userRole = profile.role;
      const userName = profile.name;

      let representativeName: string | null = null;

      // If user is advertiser, fetch representative name from advertiser_profiles
      if (profile.role === 'advertiser') {
        const { data: advertiserProfile, error: advertiserError } = await supabase
          .from('advertiser_profiles')
          .select('representative_name')
          .eq('user_id', result.data.user.id)
          .maybeSingle() as { data: { representative_name: string | null } | null; error: any };
        
        if (advertiserError) {
          console.error('Advertiser profile fetch error:', advertiserError);
        } else if (advertiserProfile) {
          representativeName = advertiserProfile.representative_name ?? null;
        }
      }

      const nextSnapshot: CurrentUserSnapshot = {
        status: "authenticated" as const,
        user: {
          id: result.data.user.id,
          email: result.data.user.email,
          name: userName,
          representativeName,
          appMetadata: result.data.user.app_metadata ?? {},
          userMetadata: result.data.user.user_metadata ?? {},
          role: userRole as 'influencer' | 'advertiser' | null,
        },
      };

      setSnapshot(nextSnapshot);
      queryClient.setQueryData(["currentUser"], nextSnapshot);
    } catch (error) {
      const fallbackSnapshot: CurrentUserSnapshot = {
        status: "unauthenticated",
        user: null,
      };
      setSnapshot(fallbackSnapshot);
      queryClient.setQueryData(["currentUser"], fallbackSnapshot);
    }
  }, [queryClient]);

  const value = useMemo<CurrentUserContextValue>(() => {
    return {
      ...snapshot,
      refresh,
      isAuthenticated: snapshot.status === "authenticated",
      isLoading: snapshot.status === "loading",
    };
  }, [refresh, snapshot]);

  return (
    <CurrentUserContext.Provider value={value}>
      {children}
    </CurrentUserContext.Provider>
  );
};

export const useCurrentUserContext = () => {
  const value = useContext(CurrentUserContext);

  if (!value) {
    throw new Error("CurrentUserProvider가 트리 상단에 필요합니다.");
  }

  return value;
};
