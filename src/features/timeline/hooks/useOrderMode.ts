import { useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import type { OrderDirection, OrderMode } from "@/domain/entities/title";
import {
  defaultDirectionOf,
  isOrderDirection,
  isOrderMode,
} from "@/domain/services/ordering";

const PARAM = "order";
const DIRECTION_PARAM = "dir";
const DEFAULT: OrderMode = "release";

export function useOrderMode() {
  const [searchParams, setSearchParams] = useSearchParams();
  const raw = searchParams.get(PARAM);
  const mode: OrderMode = isOrderMode(raw) ? raw : DEFAULT;
  const rawDirection = searchParams.get(DIRECTION_PARAM);
  const direction: OrderDirection = isOrderDirection(rawDirection)
    ? rawDirection
    : defaultDirectionOf(mode);

  const setMode = useCallback(
    (next: OrderMode) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current);
          if (next === DEFAULT) params.delete(PARAM);
          else params.set(PARAM, next);
          // Each order starts its own way round: best first, but oldest first.
          params.delete(DIRECTION_PARAM);
          return params;
        },
        { replace: true },
      );
    },
    [setSearchParams],
  );

  const setDirection = useCallback(
    (next: OrderDirection) => {
      setSearchParams(
        (current) => {
          const params = new URLSearchParams(current);
          if (next === defaultDirectionOf(mode)) params.delete(DIRECTION_PARAM);
          else params.set(DIRECTION_PARAM, next);
          return params;
        },
        { replace: true },
      );
    },
    [mode, setSearchParams],
  );

  return { mode, setMode, direction, setDirection };
}
