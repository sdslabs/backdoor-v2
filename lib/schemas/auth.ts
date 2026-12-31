import { z } from 'zod';

export const LoginSchema = z.object({
  username: z.string().min(1, 'Username is required'),
  password: z.string().min(1, 'Password is required'),
});

export const EmailSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
});

export const OtpSchema = z.object({
  otp: z.string().regex(/^[0-9]{6}$/, { message: 'OTP must be 6 digits' }),
});

export const VerifyOtpSchema = z.object({
  email: z.string().email({ message: 'Invalid email address' }),
  otp: z.string().regex(/^[0-9]{6}$/, { message: 'OTP must be 6 digits' }),
});

const PasswordSchema = z.string().refine((value) => {
  const bytes = new TextEncoder().encode(value).length;
  return value.trim().length > 0 && bytes >= 12 && bytes <= 128;
}, 'Password must contain 12 to 128 bytes and cannot be blank');

export const NewPasswordSchema = z
  .object({
    newPassword: PasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.newPassword === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const RegisterUserSchema = z
  .object({
    fullName: z.string().min(3, { message: 'Full name too short' }),
    username: z.string().min(3, { message: 'Username too short' }),
    email: z.string().email({ message: 'Invalid email address' }),
    password: PasswordSchema,
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ['confirmPassword'],
    message: 'Passwords do not match',
  });

export const BackgroundNotificationSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  desc: z.string().min(1, 'Description is required'),
});
