import type { ReactNode } from "react";

interface Props {
  children: ReactNode;
}

export function BlockWrapper({ children }: Props) {
  return (
    <div className="scroll-revealed" data-openpage-block-wrapper="true" style={{ display: "contents" }}>
      {children}
    </div>
  );
}
