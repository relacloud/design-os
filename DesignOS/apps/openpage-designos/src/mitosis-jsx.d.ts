// Mitosis recognizes these JSX control components in authored `.lite.tsx` files.
// These ambient declarations only satisfy the app's TS checker; the Mitosis parser
// consumes the source files and emits real target components.
declare const Slot: (props: any) => any;
declare const Show: (props: any) => any;
declare const For: (props: any) => any;

declare module "@builder.io/mitosis" {
  export function useStore<T>(value: T): T;
}
