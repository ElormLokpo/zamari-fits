import { eq } from "drizzle-orm";
import { getDb } from "../../db";
import { users, type User } from "../../db/schema";
import { fail } from "../../lib/utils";
import { hashPassword, verifyPassword, checkOtp, sendOtp } from "../../lib/utils";


async function findByPhone(phone: string) {
    return getDb().query.users.findFirst({ where: eq(users.phone, phone) });
}

function sanitize(user: User) {
    const {
        passwordHash,
        createdAt,
        ...safe
    } = user;


    void createdAt;
    void passwordHash;

    return safe;
}

export async function registerUser(input: {
    name: string;
    phone: string;
    password: string;
}) {
    const db = getDb();
    const existing = await findByPhone(input.phone);

    if (existing)
        return fail(409, "This number already has an account. Please log in.");

    const passwordHash = await hashPassword(input.password);


    const [user] = await db.insert(users).values({ name: input.name, phone: input.phone, passwordHash }).returning();


    await sendOtp(input.phone, "register");

    return sanitize(user);

}

export async function verifyRegistration(phone: string, code: string) {
    if (!(await checkOtp(phone, "register", code)))
        fail(400, "That code is wrong or has expired.");

    const [user] = await getDb()
        .update(users)
        .set({ verifiedAt: new Date() })
        .where(eq(users.phone, phone))
        .returning();
    if (!user) fail(404, "We couldn't find that account.");
    return sanitize(user);
}

export async function login(phone: string, password: string) {


    const user = await findByPhone(phone);

    if (!user || !(await verifyPassword(password, user.passwordHash))) {
        fail(401, "Wrong phone number or password.");
    }

    return sanitize(user);
}

export async function requestPasswordReset(phone: string) {
    const user = await findByPhone(phone);

    if (user?.verifiedAt) await sendOtp(phone, "reset");
}

export async function resetPassword(phone: string, code: string, password: string) {
    if (!(await checkOtp(phone, "reset", code)))
        fail(400, "That code is wrong or has expired.");
    await getDb()
        .update(users)
        .set({ passwordHash: await hashPassword(password) })
        .where(eq(users.phone, phone));
}

export async function getUser(id: string) {
    return getDb().query.users.findFirst({
        where: eq(users.id, id),
        columns: { id: true, name: true, phone: true, role: true },
    });
}
