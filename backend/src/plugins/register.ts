import type { FastifyInstance } from "fastify";
import fastifyStatic from "@fastify/static";
import swagger from "@fastify/swagger";
import swaggerUi from "@fastify/swagger-ui";
import { PrismaClient } from "@prisma/client";
import { ServiceContainer } from "../container.js";
import path from "path";
import mime from "mime-types";

import { errorHandler } from "../common/middlewares/error-handler.js";

const prisma = new PrismaClient();
const container = new ServiceContainer(prisma);

declare module "fastify" {
  interface FastifyInstance {
    db: PrismaClient;
    container: ServiceContainer;
    authenticate: (request: any, reply: any) => Promise<void>;
  }
}

export async function registerPlugins(app: FastifyInstance) {
  // Register error handler
  app.setErrorHandler(errorHandler);

  // Decorate app with db and container
  app.decorate("db", prisma);
  app.decorate("container", container);

  // Initialize repositories
  // const roleRepository = new RoleRepository(prisma);

  // Initialize services
  // const roleService = new RoleService(roleRepository);

  // Initialize controllers
  // const roleController = new RoleController(roleService);

  // Decorate app with authenticate middleware
  // const authMiddleware = createAuthMiddleware(authService, userRepository);
  // app.decorate("authenticate", authMiddleware);

  // Register routes
  await app.register(async instance => {
    // await authRoutes(instance, authController);
  });

  //? Register static file serving for uploads with enhanced security headers
  app.register(fastifyStatic, {
    root: path.join(process.cwd(), "uploads"),
    prefix: "/uploads/",
    index: false,
    decorateReply: false,
    setHeaders: (res, filePath) => {
      const mimeType = mime.lookup(filePath) || "application/octet-stream";
      res.setHeader("Content-Type", mimeType);

      // For PDF files, set headers to allow inline viewing
      if (mimeType === "application/pdf") {
        res.setHeader("Content-Disposition", "inline");
        res.setHeader("X-Frame-Options", "SAMEORIGIN");
        res.setHeader("Cache-Control", "public, max-age=3600");
      } else if (mimeType.startsWith("image/")) {
        res.setHeader("Content-Disposition", "inline");
        res.setHeader("Cache-Control", "public, max-age=31536000, immutable");
      } else {
        res.setHeader("Content-Disposition", "attachment");
        res.setHeader("Cache-Control", "public, max-age=3600");
      }

      res.setHeader("X-Content-Type-Options", "nosniff");
    },
  });

  await app.register(swagger, {
    openapi: {
      info: { title: "TVE Management API", version: "1.0.0" },
    },
  });
  await app.register(swaggerUi, { routePrefix: "/docs" });
}
