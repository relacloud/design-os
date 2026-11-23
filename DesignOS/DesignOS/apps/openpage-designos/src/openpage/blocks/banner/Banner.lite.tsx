import "./Banner.css";

interface BannerProps {
  variant?: "ribbon" | "bar";
  text?: string;
  linkText?: string;
  linkUrl?: string;
}

export default function Banner(props: BannerProps) {
  return (
    <div
      className="scroll-revealed"
      data-openpage-block-wrapper="true"
      style={{ display: "contents" }}
    >
      {props.variant === "bar" ? (
        <div className="px-6 py-3 @lg:px-9">
          <div className="reveal-fade-up reveal-d1 flex items-center justify-between gap-4 px-5 py-3.5 rounded-lg border border-border-default bg-bg-2">
            <span className="text-[13px] text-text-1">{props.text ?? "Announcement"}</span>
            {props.linkText && (
              <a href={props.linkUrl ?? "#"} className="openpage-banner-link text-[13px] font-medium text-green hover:text-green-dim transition-colors flex items-center gap-1 shrink-0">
                {props.linkText}<span aria-hidden="true">→</span>
              </a>
            )}
          </div>
        </div>
      ) : (
        <div className="reveal-fade-up reveal-d1 flex items-center justify-center gap-3 px-4 py-2.5 bg-green/10 border-b border-green/20">
          <span className="text-[12.5px] text-text-0 font-medium">{props.text ?? "Announcement"}</span>
          {props.linkText && (
            <a href={props.linkUrl ?? "#"} className="openpage-banner-link text-[12.5px] font-semibold text-green hover:text-green-dim transition-colors flex items-center gap-1">
              {props.linkText}<span aria-hidden="true">→</span>
            </a>
          )}
        </div>
      )}
    </div>
  );
}
