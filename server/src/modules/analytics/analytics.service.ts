import { sql } from "drizzle-orm";
import { getDb } from "../../db";

import { rankByDemand } from "../../lib/utils";



export type Analytics = Awaited<ReturnType<typeof compute>>;

export function getAnalytics() {
    return  compute();
}

async function compute() {
    const db = getDb();

    const [overview] = await db.execute<{
        pending: number;
        confirmed: number;
        out_for_delivery: number;
        delivered: number;
        revenue: number;
    }>(sql`
    select
      count(*) filter (where status = 'pending')::int as pending,
      count(*) filter (where status = 'confirmed')::int as confirmed,
      count(*) filter (where status = 'out_for_delivery')::int as out_for_delivery,
      count(*) filter (where status = 'delivered')::int as delivered,
      coalesce(sum(total) filter (where status = 'delivered'), 0)::int as revenue
    from orders
  `);

   
    const perDay = await db.execute<{ day: string; orders: number }>(sql`
    select to_char(d.day, 'YYYY-MM-DD') as day, count(o.id)::int as orders
    from generate_series(current_date - 13, current_date, interval '1 day') as d(day)
    left join orders o
      on o.created_at::date = d.day and o.status not in ('cancelled', 'failed')
    group by d.day
    order by d.day
  `);

   
    const signals = await db.execute<{
        id: string;
        slug: string;
        name: string;
        brand: string;
        price: number;
        category: "footwear" | "clothing" | "accessories";
        gender: "men" | "women" | "kids" | "unisex";
        image: string | null;
        views: number;
        requests: number;
        units_sold: number;
    }>(sql`
    select
      p.id, p.slug, p.name, p.brand, p.price, p.category, p.gender, p.images[1] as image,
      coalesce((
        select sum(v.views) from product_daily_views v
        where v.product_id = p.id and v.day > current_date - 30
      ), 0)::int as views,
      coalesce((
        select count(*) from request_votes rv
        join product_requests r on r.id = rv.request_id
        where r.product_id = p.id
      ), 0)::int as requests,
      coalesce((
        select sum(oi.quantity) from order_items oi
        join orders o on o.id = oi.order_id
        where oi.product_id = p.id
          and o.status not in ('cancelled', 'failed')
          and o.created_at > now() - interval '30 days'
      ), 0)::int as units_sold
    from products p
    where p.is_active
  `);

    const inDemand = rankByDemand(
        signals.map((row) => ({
            id: row.id,
            slug: row.slug,
            name: row.name,
            brand: row.brand,
            price: row.price,
            category: row.category,
            gender: row.gender,
            image: row.image,
            views: row.views,
            requests: row.requests,
            unitsSold: row.units_sold,
        })),
    ).slice(0, 8);


    const wanted = await db.execute<{ id: string; title: string; votes: number }>(sql`
    select r.id, r.title, count(rv.user_id)::int as votes
    from product_requests r
    left join request_votes rv on rv.request_id = r.id
    where r.status = 'open'
    group by r.id
    order by votes desc, r.created_at desc
    limit 8
  `);

    const topSizes = await db.execute<{ size: string; units: number }>(sql`
    select oi.size, sum(oi.quantity)::int as units
    from order_items oi
    join orders o on o.id = oi.order_id
    where o.status not in ('cancelled', 'failed') and o.created_at > now() - interval '30 days'
    group by oi.size
    order by units desc
    limit 6
  `);

    const lowStock = await db.execute<{
        product_id: string;
        name: string;
        size: string;
        stock: number;
    }>(sql`
    select p.id as product_id, p.name, v.size, v.stock
    from product_variants v
    join products p on p.id = v.product_id
    where p.is_active and v.stock <= 3
    order by v.stock, p.name
    limit 10
  `);

    return {
        overview: overview ?? {
            pending: 0,
            confirmed: 0,
            out_for_delivery: 0,
            delivered: 0,
            revenue: 0,
        },
        perDay: [...perDay],
        inDemand,
        wanted: [...wanted],
        topSizes: [...topSizes],
        lowStock: [...lowStock],
    };
}
