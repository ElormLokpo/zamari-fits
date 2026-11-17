import { eq } from "drizzle-orm";
import { RequestInput } from "../../config";
import { getDb } from "../../db";
import { productRequests } from "../../db/schema";
import { REQUEST_STATUSES } from "../../types"
import { fail } from "../../lib/utils";



export const createRequest = async (input: RequestInput) => {
  const db = await getDb();
  await db.insert(productRequests).values(input);
  return true

}

export const getAllRequests = async () => {
  const db = await getDb();
  return db.select().from(productRequests);

}

export const getRequest = async (id: string) => {
  const db = await getDb();
  const [request] = await db.select().from(productRequests).where(eq(productRequests.id, id))
  if (!request) fail(404, "Product request not found")
  return request;
}



export const updateRequest = async (
  id: string,
  input: RequestInput 
) => {
  const db = await getDb();

  await db
    .update(productRequests)
    .set({
      ...input,
     
    }).where(eq(productRequests.id, id))
};


export const deleteRequest = async (id: string) => {
  const db = await getDb();

  await db.delete(productRequests).where(eq(productRequests.id, id))

}