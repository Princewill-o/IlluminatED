import { cn } from "@/lib/utils";

/** A drawn certificate, used as a sample on public pages and as the reveal at the end of a simulation. */
export function CertificateSpecimen({
  title,
  workplace,
  detail,
  kind = "Certificate of completion",
  sample = true,
  play = false,
  className,
}: {
  title: string;
  workplace?: string;
  /** One line under the title, such as the time or the skills practised. */
  detail: string;
  kind?: string;
  /** Marks the certificate as an example so nobody mistakes it for a real one. */
  sample?: boolean;
  /** Play the unroll, signature and stamp once. */
  play?: boolean;
  className?: string;
}) {
  return (
    <div
      role="img"
      aria-label={`${sample ? "Sample certificate" : "Certificate"}: ${title}${workplace ? `, ${workplace} simulation` : ""}. ${detail}`}
      className={cn("relative overflow-hidden rounded-[14px] border-2 border-[#1d1a4a] bg-[#fffdf5] p-5 text-[#1d1a4a] sm:p-7", play && "cert-play", className)}
    >
      <svg aria-hidden viewBox="0 0 400 60" preserveAspectRatio="none" className="absolute inset-x-0 top-0 h-9 w-full">
        <path d="M0 0h400v18Q300 58 200 34T0 40Z" fill="#5141b5" />
        <path d="M0 40Q100 10 200 34T400 18" fill="none" stroke="#ffd23f" strokeWidth="4" vectorEffect="non-scaling-stroke" />
      </svg>
      <div aria-hidden className="relative pt-7">
        <p className="text-sm font-semibold">{kind}</p>
        <p className="site-display mt-1 text-2xl leading-tight sm:text-[1.75rem]">{title}</p>
        {workplace && <p className="mt-0.5 text-sm">{workplace} simulation, IllumWorld</p>}
        <p className="mt-4 text-sm text-[#4c4a72]">{sample ? "Awarded to" : "Ready for"}</p>
        <p className="text-lg font-bold">{sample ? "Your name here" : "You"}</p>
        <p className="mt-2 max-w-[17rem] text-sm leading-6 text-[#4c4a72]">{detail}</p>
        <div className="mt-4 flex items-end justify-between gap-4">
          <svg viewBox="0 0 150 44" className="h-10 w-32" fill="none" stroke="#1d1a4a" strokeWidth="2.4" strokeLinecap="round">
            <path className="cert-sign" d="M6 32C14 8 24 4 24 14S12 38 18 38 34 18 38 18s-4 18 2 18 10-16 14-16-2 16 4 16 12-24 20-26-8 26 0 26 12-12 18-12 2 10 10 10 14-6 28-8" />
          </svg>
          <svg viewBox="0 0 100 100" className="cert-stamp size-20 shrink-0 sm:size-24">
            <path d="M50 3l9 8 12-3 5 11 12 3 0 12 9 8-6 10 3 12-11 5-3 12-12 0-8 9-10-6-10 6-8-9-12 0-3-12-11-5 3-12-6-10 9-8 0-12 12-3 5-11 12 3z" fill="#ffd23f" stroke="#1d1a4a" strokeWidth="3" strokeLinejoin="round" />
            <path d="M33 50l12 12 23-25" fill="none" stroke="#1d1a4a" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" />
          </svg>
        </div>
      </div>
      {sample && <span aria-hidden className="absolute top-12 right-4 rounded-md border-2 border-current px-2 py-0.5 text-sm font-bold text-[#5141b5]">Sample</span>}
    </div>
  );
}
