import User from "@models/user";
import { getServerSession } from "next-auth";

export async function verifyAdmin() {
  const session = await getServerSession();

  if (!session?.user?.email) {
    return { success: false, msg: "Unauthorized Access!" };
  }

  const requestedUser = await User.findOne({
    email: session.user.email,
  }).select("role");

  if (requestedUser?.role !== "admin") {
    return { success: false, msg: "Unauthorized Access!" };
  }

  return { success: true };
}