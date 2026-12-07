"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { errorMessage } from "./utils";

// Kichik ma'lumot yuklash hook'i. deps o'zgarsa qayta yuklaydi,
// yuklanayotganda eski ma'lumot ko'rinib turadi (miltillamaydi).
export function useQuery<T>(fetcher: () => Promise<T>, deps: unknown[]) {
  const [tick, setTick] = useState(0);
  const key = `${JSON.stringify(deps)}:${tick}`;
  const [state, setState] = useState<{ key: string; data?: T; error?: string }>({ key: "" });

  const fetcherRef = useRef(fetcher);
  useEffect(() => {
    fetcherRef.current = fetcher;
  });

  useEffect(() => {
    let ignore = false;
    fetcherRef
      .current()
      .then((data) => !ignore && setState({ key, data }))
      .catch((e) => !ignore && setState((s) => ({ key, data: s.data, error: errorMessage(e) })));
    return () => {
      ignore = true;
    };
  }, [key]);

  const reload = useCallback(() => setTick((t) => t + 1), []);
  const mutate = useCallback(
    (updater: (data: T) => T) =>
      setState((s) => (s.data === undefined ? s : { ...s, data: updater(s.data) })),
    []
  );

  return {
    data: state.data,
    error: state.error,
    loading: state.key !== key,
    reload,
    mutate,
  };
}
