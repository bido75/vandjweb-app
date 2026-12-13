"use client";

import { getCalApi } from "@calcom/embed-react";
import { useEffect } from "react";
import { site } from "@/lib/site";
import { b } from "@/lib/ui";
import { Icon } from "./Icon";

export function BookingButton({ kind = "primary", className = "" }: { kind?: "primary" | "gold" | "ghostDark"; className?: string }) {
  useEffect(() => {
    void (async () => {
      const cal = await getCalApi({ namespace: "30min" });
      cal("ui", { hideEventTypeDetails: false, layout: "month_view" });
    })();
  }, []);

  return (
    <button
      type="button"
      className={b(kind, className)}
      data-cal-namespace="30min"
      data-cal-link={site.calBookingLink}
      data-cal-config='{"layout":"month_view","useSlotsViewOnSmallScreen":"true"}'
    >
      <Icon name="calendar" className="h-4 w-4" /> Book a free 30-minute call
    </button>
  );
}
