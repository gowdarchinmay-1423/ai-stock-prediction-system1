/**
 * @file utils/validationSchemas.ts
 * Zod Validation Schemas for Login, Registration, Profile, and Password Reset forms.
 */

import { z } from 'zod';

export const loginSchema = z.object({
  email: z
    .string()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
  password: z
    .string()
    .min(6, 'Password must be at least 6 characters'),
  rememberMe: z.boolean().optional(),
});

export type LoginFormData = z.infer<typeof loginSchema>;

export const registerSchema = z
  .object({
    name: z
      .string()
      .min(2, 'Full name must be at least 2 characters'),
    email: z
      .string()
      .min(1, 'Email address is required')
      .email('Please enter a valid email address'),
    password: z
      .string()
      .min(6, 'Password must be at least 6 characters'),
    confirmPassword: z
      .string()
      .min(6, 'Please confirm your password'),
    riskPreference: z.enum(['Conservative', 'Moderate', 'Aggressive'], {
      message: 'Please select a risk profile',
    }),
    investmentExperience: z.enum(['Beginner', 'Intermediate', 'Advanced'], {
      message: 'Please select your experience level',
    }),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: 'Passwords do not match',
    path: ['confirmPassword'],
  });

export type RegisterFormData = z.infer<typeof registerSchema>;

export const profileSchema = z.object({
  name: z.string().min(2, 'Name must be at least 2 characters'),
  email: z.string().email('Please enter a valid email address'),
  riskPreference: z.enum(['Conservative', 'Moderate', 'Aggressive']),
  investmentExperience: z.enum(['Beginner', 'Intermediate', 'Advanced']),
});

export type ProfileFormData = z.infer<typeof profileSchema>;

export const forgotPasswordSchema = z.object({
  email: z
    .string()
    .min(1, 'Email address is required')
    .email('Please enter a valid email address'),
});

export type ForgotPasswordFormData = z.infer<typeof forgotPasswordSchema>;
