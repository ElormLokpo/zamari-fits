
import { couriers, productVariants, products, users } from "./schema";
import { sql } from "drizzle-orm";
import { slugify } from "../lib/utils";

import { getDb } from "./index";


const withSamples = process.argv.includes("--sample");



const SHOE_SIZES = ["40", "41", "42", "43", "44"];
const CLOTHING_SIZES = ["S", "M", "L", "XL"];

const SAMPLE_PRODUCTS = [
    {
        name: "Court Classic Low",
        brand: "Stride",
        category: "footwear",
        gender: "men",
        price: 45000,
        sizes: SHOE_SIZES,
    },
    {
        name: "Court Classic Low",
        brand: "Stride",
        category: "footwear",
        gender: "women",
        price: 45000,
        sizes: ["37", "38", "39", "40", "41"],
    },
    {
        name: "Air Runner 3",
        brand: "Apex",
        category: "footwear",
        gender: "men",
        price: 62000,
        sizes: SHOE_SIZES,
    },
    {
        name: "Retro High 85",
        brand: "Apex",
        category: "footwear",
        gender: "unisex",
        price: 78000,
        sizes: SHOE_SIZES,
    },
    {
        name: "Trail Grip",
        brand: "Northline",
        category: "footwear",
        gender: "men",
        price: 55000,
        sizes: SHOE_SIZES,
    },
    {
        name: "Training Tee",
        brand: "Northline",
        category: "clothing",
        gender: "men",
        price: 12000,
        sizes: CLOTHING_SIZES,
    },
    {
        name: "Fleece Hoodie",
        brand: "Stride",
        category: "clothing",
        gender: "unisex",
        price: 32000,
        sizes: CLOTHING_SIZES,
    },
    {
        name: "Compression Leggings",
        brand: "Apex",
        category: "clothing",
        gender: "women",
        price: 24000,
        sizes: ["XS", ...CLOTHING_SIZES],
    },
    {
        name: "Running Shorts",
        brand: "Northline",
        category: "clothing",
        gender: "men",
        price: 15000,
        sizes: CLOTHING_SIZES,
    },
    {
        name: "Gym Duffel",
        brand: "Stride",
        category: "accessories",
        gender: "unisex",
        price: 28000,
        sizes: ["One size"],
    },
] as const;

async function seedSamples() {
    const db = getDb();

    for (const sample of SAMPLE_PRODUCTS) {
        const [product] = await db
            .insert(products)
            .values({
                slug: slugify(`${sample.brand} ${sample.name} ${sample.gender}`),
                name: sample.name,
                brand: sample.brand,
                category: sample.category,
                gender: sample.gender,
                images: [
                    "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?q=80&w=1925&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
                    "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?q=80&w=1925&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
                    "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?q=80&w=1925&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
                    "https://images.unsplash.com/photo-1600185365926-3a2ce3cdb9eb?q=80&w=1925&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D"

                ],
                price: sample.price,
                description: "Sample product. Edit or delete it from the admin screen.",
            })
            .onConflictDoNothing()
            .returning();
        if (!product) continue; 

        await db.insert(productVariants).values(
            sample.sizes.map((size, index) => ({
                productId: product.id,
                size,
                stock: index % 3 === 0 ? 2 : 6,
            })),
        );
    }

    const [count] = await db.select({ n: sql<number>`count(*)::int` }).from(couriers);
    if (!count?.n) {
        await db.insert(couriers).values([
            { name: "Kofi Mensah", phone: "+233241112222" },
            { name: "Ama Boateng", phone: "+233201113333" },
        ]);
    }
    console.log("Sample products and couriers added.");
}

async function main() {

    await seedSamples();
    process.exit(0);
}

main().catch((error) => {
    console.error(error);
    process.exit(1);
});
