import { useCallback, useRef, useState } from 'react';
import { triggerHapticFeedback } from '../utils/deviceDetection';

interface UseLongPressOptions {
  onLongPress: () => void;
  onClick?: () => void;
  delay?: number;
}

export function useLongPress({
  onLongPress,
  onClick,
  delay = 600,
}: UseLongPressOptions) {
  const [longPressTriggered, setLongPressTriggered] = useState(false);
  const timeout = useRef<NodeJS.Timeout>();
  const target = useRef<EventTarget>();

  const start = useCallback(
    (event: React.TouchEvent | React.MouseEvent) => {
      event.preventDefault();
      target.current = event.target;
      timeout.current = setTimeout(() => {
        triggerHapticFeedback('medium');
        onLongPress();
        setLongPressTriggered(true);
      }, delay);
    },
    [onLongPress, delay]
  );

  const clear = useCallback(
    (event: React.TouchEvent | React.MouseEvent, shouldTriggerClick = true) => {
      if (timeout.current) {
        clearTimeout(timeout.current);
      }

      if (shouldTriggerClick && !longPressTriggered && onClick) {
        onClick();
      }

      setLongPressTriggered(false);
    },
    [onClick, longPressTriggered]
  );

  return {
    onTouchStart: start,
    onTouchEnd: clear,
    onTouchMove: (e: React.TouchEvent) => {
      if (timeout.current) {
        clearTimeout(timeout.current);
      }
    },
  };
}
