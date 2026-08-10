import { Elysia, t } from "elysia";
import { db } from "./db";
import { users } from "./db/schema";
import { usersRoute } from "./routes/users-route";

const port = Number(process.env.PORT) || 3000;

const app = new Elysia()
  .use(usersRoute)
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
  .listen(port);

console.log(`🚀 Server ElysiaJS berjalan di ${app.server?.hostname}:${app.server?.port}`);
