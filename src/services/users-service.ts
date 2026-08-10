import { db } from "../db";
import { users } from "../db/schema";
import { eq } from "drizzle-orm";

export interface RegisterDTO {
  name?: string;
  email?: string;
  password?: string;
}

export interface LoginDTO {
  email?: string;
  password?: string;
}

export class UsersService {
  static async register({ name, email, password }: RegisterDTO) {
    try {
      if (!name || !email || !password) {
        return { success: false, message: "User gagal dibuat" };
      }

      // Check if email already exists
      const existingUser = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (existingUser.length > 0) {
        return { success: false, message: "User gagal dibuat" };
      }

      // Hash password using Bun's native password hasher
      const hashedPassword = await Bun.password.hash(password);

      // Insert new user
      await db.insert(users).values({
        name,
        email,
        password: hashedPassword,
      });

      return { success: true, message: "User berhasil dibuat" };
    } catch (error) {
      return { success: false, message: "User gagal dibuat" };
    }
  }

  static async login({ email, password }: LoginDTO) {
    try {
      if (!email || !password) {
        return { success: false, message: "User gagal login" };
      }

      // Find user by email
      const [user] = await db
        .select()
        .from(users)
        .where(eq(users.email, email))
        .limit(1);

      if (!user) {
        return { success: false, message: "User gagal login" };
      }

      // Verify password
      const isPasswordValid = await Bun.password.verify(password, user.password);

      if (!isPasswordValid) {
        return { success: false, message: "User gagal login" };
      }

      return { success: true, message: "User berhasil login" };
    } catch (error) {
      return { success: false, message: "User gagal login" };
    }
  }
}
