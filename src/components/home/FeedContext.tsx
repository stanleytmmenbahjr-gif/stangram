import { createContext, useContext, useMemo, useState, type ReactNode } from "react";

export type CreatedPost = {
  id: string;
  caption: string;
  audience: "Everyone" | "Friends";
  mediaUri?: string;
  mediaKind?: "image" | "video";
};

type FeedContextValue = {
  posts: CreatedPost[];
  saved: string[];
  addPost: (post: Omit<CreatedPost, "id">) => void;
  toggleSaved: (id: string) => void;
};

const FeedContext = createContext<FeedContextValue | null>(null);

export function FeedProvider({ children }: { children: ReactNode }) {
  const [posts, setPosts] = useState<CreatedPost[]>([]);
  const [saved, setSaved] = useState<string[]>([]);
  const value = useMemo(() => ({
    posts,
    saved,
    addPost: (post: Omit<CreatedPost, "id">) => setPosts((items) => [{ ...post, id: `${Date.now()}-${items.length}` }, ...items]),
    toggleSaved: (id: string) => setSaved((items) => items.includes(id) ? items.filter((item) => item !== id) : [...items, id]),
  }), [posts, saved]);
  return <FeedContext.Provider value={value}>{children}</FeedContext.Provider>;
}

export function useFeed() {
  const value = useContext(FeedContext);
  if (!value) throw new Error("useFeed must be used inside FeedProvider.");
  return value;
}
