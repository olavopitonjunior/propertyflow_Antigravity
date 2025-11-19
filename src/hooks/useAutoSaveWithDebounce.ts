import { useEffect, useRef } from "react";
import { useAutoSave } from "./useAutoSave";

export const useAutoSaveWithDebounce = (data: any, delay: number = 3000) => {
  const { saveProgress, isSaving } = useAutoSave();
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const dataRef = useRef(data);

  useEffect(() => {
    dataRef.current = data;
  }, [data]);

  useEffect(() => {
    // Limpar timeout anterior
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
    }

    // Criar novo timeout
    timeoutRef.current = setTimeout(() => {
      console.log("🔄 Auto-salvando após inatividade...");
      saveProgress();
    }, delay);

    // Cleanup
    return () => {
      if (timeoutRef.current) {
        clearTimeout(timeoutRef.current);
      }
    };
  }, [data, delay, saveProgress]);

  return { isSaving };
};
