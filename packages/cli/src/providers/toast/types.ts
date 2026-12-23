export type ToastVariant = "success" | "error" | "info";

export type ToastOptions = {
    message: string;
    variant?: ToastVariant;
    duration?: number;
}

// 3 sec default duration
export const DEFAULT_TOAST_DURATION = 3000;