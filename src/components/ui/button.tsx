import * as React from "react";
import { Slot } from "@radix-ui/react-slot";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "@/lib/utils";

const buttonVariants = cva(
  "inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg text-sm font-medium transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[oklch(0.80_0.15_215)] disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:size-4 [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default:
          "bg-[oklch(0.80_0.15_215)] text-[#010919] font-semibold hover:bg-[oklch(0.86_0.14_215)] active:bg-[oklch(0.74_0.15_215)]",
        secondary:
          "bg-[oklch(0.16_0.03_255)] text-[oklch(0.95_0.01_255)] border border-[oklch(0.80_0.14_215/0.16)] hover:bg-[oklch(0.20_0.035_255)] hover:border-[oklch(0.80_0.14_215/0.32)]",
        outline:
          "border border-[oklch(0.80_0.14_215/0.22)] bg-transparent text-[oklch(0.92_0.01_255)] hover:bg-[oklch(0.16_0.03_255)] hover:border-[oklch(0.80_0.15_215/0.45)]",
        ghost:
          "bg-transparent text-[oklch(0.80_0.02_255)] hover:bg-[oklch(0.16_0.03_255)] hover:text-white",
      },
      size: {
        default: "h-11 px-4 sm:h-9",
        sm: "h-10 px-3 text-xs sm:h-8",
        lg: "h-12 px-6 text-sm sm:h-10",
        icon: "h-11 w-11 sm:h-9 sm:w-9",
      },
    },
    defaultVariants: {
      variant: "default",
      size: "default",
    },
  }
);

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement>,
    VariantProps<typeof buttonVariants> {
  asChild?: boolean;
}

const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant, size, asChild = false, ...props }, ref) => {
    const Comp = asChild ? Slot : "button";
    return (
      <Comp
        className={cn(buttonVariants({ variant, size, className }))}
        ref={ref}
        {...props}
      />
    );
  }
);
Button.displayName = "Button";

export { Button, buttonVariants };
