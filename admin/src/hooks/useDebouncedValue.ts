import { useEffect, useState } from "react";

export default function useDebouncedValue<T>(value: T, delay = 300) {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handle = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);
    return () => clearTimeout(handle);
  }, [value, delay]);

  return debouncedValue;
}
