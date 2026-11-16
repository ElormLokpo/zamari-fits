import { RequestInput } from "../../config";
import { getDb } from "../../db";
import { productRequests } from "../../db/schema";
import { REQUEST_STATUSES } from "../../types"

export const createRequest = async (input: RequestInput) => {
    const db = await getDb();

    await db.insert(productRequests).values(input);

    return true

}



type RequestStatus = keyof typeof REQUEST_STATUSES;

export const updateRequest = async (
  input: RequestInput & { status: RequestStatus }
) => {
  const db = await getDb();

  await db
    .update(productRequests)
    .set({
      ...input,
      status: REQUEST_STATUSES[input.status],
    });
};