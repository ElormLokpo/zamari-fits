
import { eq, inArray } from "drizzle-orm";
import { slugify, hashPassword, normalizePhone } from "../lib/utils";
import { getDb } from "./index";
import { couriers, productVariants, products, users } from "./schema";
import type { Category, Gender } from "../types";

const withSamples = process.argv.includes("--sample");


const SHOE_IMAGES = [
  "https://images.unsplash.com/photo-1606107557195-0e29a4b5b4aa?q=80&w=1364&auto=format&fit=crop&ixlib=rb-4.1.0&ixid=NHwxMjA3fDA%3D",
 
] as const;

const SHOE_SIZES = ["40", "41", "42", "43", "44"];
const CLOTHING_SIZES = ["S", "M", "L", "XL"];

type SampleProduct = {
  name: string;
  brand: string;
  category: Category;
  gender: Gender;
  price: number;
  sizes: string[];
  images: string[];
};

const SAMPLE_PRODUCTS: SampleProduct[] = [
  {
    name: "Court Classic Low",
    brand: "Stride",
    category: "footwear",
    gender: "men",
    price: 45000,
    sizes: SHOE_SIZES,
    images: [SHOE_IMAGES[0], SHOE_IMAGES[0]],
  },
  {
    name: "Court Classic Low",
    brand: "Stride",
    category: "footwear",
    gender: "women",
    price: 45000,
    sizes: ["37", "38", "39", "40", "41"],
    images: [SHOE_IMAGES[0]],
  },
  {
    name: "Air Runner 3",
    brand: "Apex",
    category: "footwear",
    gender: "men",
    price: 62000,
    sizes: SHOE_SIZES,
    images: [SHOE_IMAGES[0], SHOE_IMAGES[0]],
  },
  {
    name: "Retro High 85",
    brand: "Apex",
    category: "footwear",
    gender: "unisex",
    price: 78000,
    sizes: SHOE_SIZES,
    images: [SHOE_IMAGES[0]],
  },
  {
    name: "Trail Grip",
    brand: "Northline",
    category: "footwear",
    gender: "men",
    price: 55000,
    sizes: SHOE_SIZES,
    images: [SHOE_IMAGES[0], SHOE_IMAGES[0]],
  },
  {
    name: "Training Tee",
    brand: "Northline",
    category: "clothing",
    gender: "men",
    price: 12000,
    sizes: CLOTHING_SIZES,
    images: [SHOE_IMAGES[0]],
  },
  {
    name: "Fleece Hoodie",
    brand: "Stride",
    category: "clothing",
    gender: "unisex",
    price: 32000,
    sizes: CLOTHING_SIZES,
    images: [SHOE_IMAGES[0]],
  },
  {
    name: "Compression Leggings",
    brand: "Apex",
    category: "clothing",
    gender: "women",
    price: 24000,
    sizes: ["XS", ...CLOTHING_SIZES],
    images: [SHOE_IMAGES[0]],
  },
  {
    name: "Running Shorts",
    brand: "Northline",
    category: "clothing",
    gender: "men",
    price: 15000,
    sizes: CLOTHING_SIZES,
    images: [SHOE_IMAGES[0]],
  },
  {
    name: "Gym Duffel",
    brand: "Stride",
    category: "accessories",
    gender: "unisex",
    price: 28000,
    sizes: ["One size"],
    images: [SHOE_IMAGES[0]],
  },
];

const SAMPLE_COURIERS = [
  { name: "Kofi Mensah", phone: "+233241112222" },
  { name: "Ama Boateng", phone: "+233201113333" },
];

async function seedAdmin(db: ReturnType<typeof getDb>) {
  const phone = normalizePhone(process.env.ADMIN_PHONE ?? "");
  const password = process.env.ADMIN_PASSWORD;

  if (!phone || !password || password.length < 8) {
    throw new Error(
      "Set ADMIN_PHONE and ADMIN_PASSWORD (8+ characters) before seeding.",
    );
  }

  const passwordHash = await hashPassword(password);

  await db
    .insert(users)
    .values({
      name: "Admin",
      phone,
      passwordHash,
      role: "admin",
      verifiedAt: new Date(),
    })
    .onConflictDoUpdate({
      target: users.phone,
      set: {
        role: "admin",
        verifiedAt: new Date(),
        passwordHash,
      },
    });

  console.log(`Admin ready: ${phone}`);
}

async function seedProducts(db: ReturnType<typeof getDb>) {
  for (const sample of SAMPLE_PRODUCTS) {
    const slug = slugify(
      `${sample.brand} ${sample.name} ${sample.gender}`,
    );

    await db.transaction(async (tx) => {
      const [product] = await tx
        .insert(products)
        .values({
          slug,
          name: sample.name,
          brand: sample.brand,
          category: sample.category,
          gender: sample.gender,
          price: sample.price,
          images: sample.images,
          description:
            "Sample product. Edit or delete it from the admin screen.",
        })
        .onConflictDoUpdate({
          target: products.slug,
          set: {
            name: sample.name,
            brand: sample.brand,
            category: sample.category,
            gender: sample.gender,
            price: sample.price,
            images: sample.images,
            description:
              "Sample product. Edit or delete it from the admin screen.",
            updatedAt: new Date(),
          },
        })
        .returning({ id: products.id });

      if (!product) {
        throw new Error(`Could not seed product: ${sample.name}`);
      }

    
      for (const [index, size] of sample.sizes.entries()) {
        await tx
          .insert(productVariants)
          .values({
            productId: product.id,
            size,
            stock: index % 3 === 0 ? 2 : 6,
          })
          .onConflictDoUpdate({
            target: [
              productVariants.productId,
              productVariants.size,
            ],
            set: {
              stock: index % 3 === 0 ? 2 : 6,
            },
          });
      }
    });
  }

  console.log(`${SAMPLE_PRODUCTS.length} sample products seeded.`);
}

async function seedCouriers(db: ReturnType<typeof getDb>) {
  const phones = SAMPLE_COURIERS.map((courier) => courier.phone);

  const existing = await db
    .select({ phone: couriers.phone })
    .from(couriers)
    .where(inArray(couriers.phone, phones));

  const existingPhones = new Set(existing.map((courier) => courier.phone));

  const missing = SAMPLE_COURIERS.filter(
    (courier) => !existingPhones.has(courier.phone),
  );

  if (missing.length > 0) {
    await db.insert(couriers).values(missing);
  }

  console.log(`${missing.length} new sample couriers added.`);
}

async function main() {
  const db = getDb();

  await seedAdmin(db);


    await seedProducts(db);
    await seedCouriers(db);
  
  console.log("Database seeding completed.");
}

main().catch((error) => {
  console.error("Database seeding failed:", error);
  process.exitCode = 1;
});
