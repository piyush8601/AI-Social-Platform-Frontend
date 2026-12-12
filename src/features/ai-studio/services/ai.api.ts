import api from '../../../services/api';
import type { AiGenerateInput, AiGenerateResponse, AiRegenerateInput, AiRegenerateResponse, AiValidateInput, AiValidateResponse } from '../types/ai.types';

export const aiApi = {
  generate: async (input: AiGenerateInput) => (await api.post<AiGenerateResponse>('/ai/generate', input)).data,
  regenerate: async (input: AiRegenerateInput) => (await api.post<AiRegenerateResponse>('/ai/regenerate', input)).data,
  validate: async (input: AiValidateInput) => (await api.post<AiValidateResponse>('/ai/validate', input)).data,
};
