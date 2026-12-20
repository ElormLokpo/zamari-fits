import { getAnalytics } from "../src/modules/analytics/analytics.service";
import { getAllOrders } from "../src/modules/orders/oders.sevice";

for (const [name, query] of [
  ["analytics", getAnalytics],
  ["orders", getAllOrders],
] as const) {
  try {
    await query();
    console.log(`${name}: OK`);
  } catch (error) {
    let cause: unknown = error;
    for (let i = 0; i < 5 && cause instanceof Error && cause.cause; i++) cause = cause.cause;
    const detail = cause as { code?: string; message?: string };
    console.error(`${name}: ${detail.code ?? "error"} ${detail.message ?? "Query failed"}`);
    process.exitCode = 1;
  }
}
process.exit(process.exitCode ?? 0);
