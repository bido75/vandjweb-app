import Link from "next/link";
import { emailDisclosure, smsDisclosure } from "@/lib/marketing";

export function MarketingConsentFields({ error }: { error?: string }) {
  return (
    <fieldset aria-describedby={error ? "marketing-consent-error" : "marketing-consent-help"} className="rounded-xl border border-line bg-mist/50 p-4">
      <legend className="px-1 text-[15px] font-bold text-ink">Optional marketing updates</legend>
      <p id="marketing-consent-help" className="mb-3 text-[13.5px] leading-relaxed text-slate">
        Your inquiry can be submitted without either option. Choose only the channels you want.
      </p>
      <div className="space-y-3">
        <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink">
          <input type="checkbox" name="smsConsent" className="mt-1 h-5 w-5 shrink-0 accent-[#16707B]" />
          <span>{smsDisclosure} <Link href="/privacy" className="font-semibold text-spec underline">Privacy Policy</Link> and <Link href="/messaging-terms" className="font-semibold text-spec underline">Messaging Terms</Link>.</span>
        </label>
        <label className="flex cursor-pointer items-start gap-3 text-[13.5px] leading-relaxed text-ink">
          <input type="checkbox" name="emailConsent" className="mt-1 h-5 w-5 shrink-0 accent-[#16707B]" />
          <span>{emailDisclosure} <Link href="/privacy" className="font-semibold text-spec underline">Privacy Policy</Link>.</span>
        </label>
      </div>
      {error && <p id="marketing-consent-error" className="mt-3 text-[13px] font-medium text-danger">{error}</p>}
    </fieldset>
  );
}
