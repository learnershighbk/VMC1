export type UserRole = 'influencer' | 'advertiser';

export type CurrentUser = {
  id: string;
  email: string | null;
  name?: string | null;
  representativeName?: string | null;
  appMetadata: Record<string, unknown>;
  userMetadata: Record<string, unknown>;
  role?: UserRole | null;
};

export type CurrentUserSnapshot =
  | { status: "authenticated"; user: CurrentUser }
  | { status: "unauthenticated"; user: null }
  | { status: "loading"; user: CurrentUser | null };

export type CurrentUserContextValue = CurrentUserSnapshot & {
  refresh: () => Promise<void>;
  isAuthenticated: boolean;
  isLoading: boolean;
};
