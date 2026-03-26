import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export const merge = (...classes: ClassValue[]) => twMerge(clsx(classes))
