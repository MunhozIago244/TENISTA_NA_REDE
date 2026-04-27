import request from "supertest";
import { describe, expect, it } from "vitest";

import { createApp } from "../../app.js";

describe("projectRoutes", () => {
  it("registra a rota publica de projetos", async () => {
    const response = await request(createApp()).get("/projects/publicos");

    expect(response.status).toBe(501);
    expect(response.body.rota).toBe("GET /projects/publicos");
  });

  it("protege a rota de criacao de projeto com token", async () => {
    const response = await request(createApp()).post("/projects").send({});

    expect(response.status).toBe(401);
    expect(response.body.erro).toBe("Token nao enviado.");
  });
});
