interface Props {
  children: React.ReactNode;
}

export function MainPanel({ children }: Props) {
  return <main className="dos-main">{children}</main>;
}
