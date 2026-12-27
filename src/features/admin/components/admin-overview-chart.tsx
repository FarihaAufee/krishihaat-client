import { BarChart3 } from "lucide-react";
import type { AdminOverviewDailyPoint } from "@/lib/krishihaat-api";
import {
  formatChartDay,
  formatCurrency,
  formatNumber,
} from "@/features/admin/overview-format";

export function AdminOverviewChart({
  daily,
}: {
  daily: AdminOverviewDailyPoint[];
}) {
  const totalOrders = daily.reduce((sum, point) => sum + point.orders, 0);
  const totalRevenue = daily.reduce((sum, point) => sum + point.revenue, 0);
  const maxOrders = daily.reduce((max, point) => Math.max(max, point.orders), 0);
  const maxRevenue = daily.reduce(
    (max, point) => Math.max(max, point.revenue),
    0,
  );
  const hasActivity = totalOrders > 0 || totalRevenue > 0;

  return (
    <section
      aria-labelledby="overview-chart-heading"
      className="rounded-xl border border-border bg-background p-5 sm:p-6"
    >
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h2
            id="overview-chart-heading"
            className="font-serif text-2xl tracking-[-0.02em] text-foreground"
          >
            7-day activity
          </h2>
          <p className="mt-1 text-xs text-muted-foreground">
            Daily orders and confirmed revenue (UTC)
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-full bg-[#14251d]"
              aria-hidden="true"
            />
            Orders
          </span>
          <span className="inline-flex items-center gap-1.5">
            <span
              className="size-2.5 rounded-full bg-[#82947a]"
              aria-hidden="true"
            />
            Revenue
          </span>
        </div>
      </div>

      {!hasActivity ? (
        <div
          role="status"
          className="mt-6 flex flex-col items-start rounded-lg border border-dashed border-border bg-[#ebe9df]/50 px-5 py-10"
        >
          <span className="flex size-10 items-center justify-center rounded-full bg-background text-muted-foreground">
            <BarChart3 size={18} aria-hidden="true" />
          </span>
          <p className="mt-4 font-serif text-xl text-foreground">
            No activity in the last 7 days.
          </p>
          <p className="mt-1.5 text-sm leading-6 text-muted-foreground">
            Orders and confirmed payments will appear here as they arrive.
          </p>
        </div>
      ) : (
        <>
          <div className="mt-5 flex flex-wrap gap-2" role="status">
            <span className="rounded-full border border-border bg-muted px-3 py-1 text-xs font-medium text-foreground">
              {formatNumber(totalOrders)} orders
            </span>
            <span className="rounded-full border border-[#82947a]/50 bg-[#82947a]/15 px-3 py-1 text-xs font-medium text-foreground">
              {formatCurrency(totalRevenue)} revenue
            </span>
          </div>

          <div className="mt-6" aria-hidden="true">
            <div className="flex items-end gap-1.5 sm:gap-3">
              {daily.map((point) => (
                <div
                  key={point.date}
                  className="flex min-w-0 flex-1 flex-col items-center gap-2"
                >
                  <div className="flex h-40 w-full items-end justify-center gap-1 sm:gap-1.5">
                    <div
                      title={`${formatChartDay(point.date)}: ${formatNumber(point.orders)} orders`}
                      className="w-full max-w-[20px] rounded-t-sm bg-[#14251d] transition-[height]"
                      style={{
                        height:
                          point.orders === 0
                            ? "0%"
                            : `${Math.max(4, (point.orders / maxOrders) * 100)}%`,
                      }}
                    />
                    <div
                      title={`${formatChartDay(point.date)}: ${formatCurrency(point.revenue)} revenue`}
                      className="w-full max-w-[20px] rounded-t-sm bg-[#82947a] transition-[height]"
                      style={{
                        height:
                          point.revenue === 0
                            ? "0%"
                            : `${Math.max(4, (point.revenue / maxRevenue) * 100)}%`,
                      }}
                    />
                  </div>
                  <span className="w-full truncate text-center text-[10px] text-muted-foreground">
                    {formatChartDay(point.date)}
                  </span>
                </div>
              ))}
            </div>
          </div>

          <ul className="sr-only">
            {daily.map((point) => (
              <li key={point.date}>
                {formatChartDay(point.date)}: {formatNumber(point.orders)} orders,{" "}
                {formatCurrency(point.revenue)} revenue
              </li>
            ))}
          </ul>
        </>
      )}
    </section>
  );
}
