import { Elysia, t } from "elysia";
import { db } from "./db";
import { users } from "./db/schema";

const port = Number(process.env.PORT) || 3000;

const app = new Elysia()
  .get("/", () => {
    return {
      status: "success",
      message: "Server ElysiaJS + Bun + MariaDB (Drizzle ORM) berjalan!",
      timestamp: new Date().toISOString(),
    };
  })
  .get("/users", async ({ set }) => {
    try {
      const allUsers = await db.select().from(users);
      return { status: "success", data: allUsers };
    } catch (error: any) {
      set.status = 500;
      return { status: "error", message: error.message || "Gagal mengambil data users" };
    }
  })
  .post(
    "/users",
    async ({ body, set }) => {
      try {
        const [result] = await db.insert(users).values({
          name: body.name,
          email: body.email,
        });
        return {
          status: "success",
          message: "User berhasil dibuat",
          data: { id: result.insertId, name: body.name, email: body.email },
        };
      } catch (error: any) {
        set.status = 500;
        return { status: "error", message: error.message || "Gagal membuat user" };
      }
    },
    {
      body: t.Object({
        name: t.String(),
        email: t.String(),
      }),
    }
  )
  .listen(port);

console.log(`🚀 Server ElysiaJS berjalan di ${app.server?.hostname}:${app.server?.port}`);
