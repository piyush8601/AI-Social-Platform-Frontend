import { useMutation, useQueryClient } from '@tanstack/react-query';
import { aiApi } from '../services/ai.api';
import type { AiGenerateInput, AiRegenerateInput, AiValidateInput } from '../types/ai.types';

export function useGenerateAiContent() {
  const client = useQueryClient();
  return useMutation({ mutationFn: (input: AiGenerateInput) => aiApi.generate(input), onSuccess: (result) => { if (result.saved) { void client.invalidateQueries({ queryKey: ['posts'] }); void client.invalidateQueries({ queryKey: ['dashboard'] }); } } });
}
export function useRegenerateAiContent() { return useMutation({ mutationFn: (input: AiRegenerateInput) => aiApi.regenerate(input) }); }
export function useValidateAiContent() { return useMutation({ mutationFn: (input: AiValidateInput) => aiApi.validate(input) }); }
