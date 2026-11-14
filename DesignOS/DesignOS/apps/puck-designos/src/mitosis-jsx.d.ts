// Mitosis recognizes these control tags in authored `.lite.tsx` files.
// This declaration exists only for TypeScript; the compiler emits target JSX.
import "react";

declare global {
  const Slot: (props: { name?: string }) => any;
  const For: (props: { each?: any[]; children?: (item: any, index: number) => any }) => any;
  const Show: (props: { when?: any; else?: any; children?: any }) => any;
}

declare module "react" {
  interface HTMLAttributes<T> {
    innerHTML?: string;
  }
}
