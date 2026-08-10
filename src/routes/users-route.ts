import { Elysia, t } from "elysia";
import { UsersService } from "../services/users-service";

export const usersRoute = new Elysia()
  .post(
    "/register",
    async ({ body, set }) => {
      const result = await UsersService.register(body);
      if (!result.success) {
        set.status = 400;
      }
      return result;
    },
    {
      body: t.Object({
        name: t.String(),
        email: t.String(),
        password: t.String(),
      }),
    }
  )
  .post(
    "/login",
    async ({ body, set }) => {
      const result = await UsersService.login(body);
      if (!result.success) {
        set.status = 400;
      }
      return result;
    },
    {
      body: t.Object({
        email: t.String(),
        password: t.String(),
      }),
    }
  );
