import type { Post, SocialPlatform } from '../../../types/post.types';

export interface GeneratedContent { caption: string; hashtags: string[]; cta: string; }
export interface ClaimValidation { isValid: boolean; unsupportedClaims: string[]; warnings: string[]; explanation: string; }
export interface AiGenerateInput { businessId: string; topic: string; targetAudience?: string; tone?: string; platforms: SocialPlatform[]; imageUrl?: string; }
export interface AiRegenerateInput { postId: string; instructions?: string; }
export interface AiValidateInput { businessId: string; caption: string; hashtags: string[]; cta?: string; }
export interface AiGenerateResponse { success: boolean; message: string; saved: boolean; content?: GeneratedContent; post?: Post; validation: ClaimValidation; }
export interface AiRegenerateResponse { success: boolean; message: string; saved: false; postId: string; content: GeneratedContent; validation: ClaimValidation; }
export interface AiValidateResponse { success: boolean; message: string; validation: ClaimValidation; }
