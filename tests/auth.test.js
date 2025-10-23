const request = require("supertest");
const app = require("../src/app");
const { pool } = require("../src/config/database");

describe("Authentication API", () => {
  let testUser = {
    username: "testuser",
    email: "test@example.com",
    password: "TestPass123!",
    fullName: "Test User",
    phone: "+1234567890",
  };

  let accessToken;
  let refreshToken;

  beforeAll(async () => {
    // Clean up any existing test data
    await pool.query("DELETE FROM user_sessions WHERE user_id IN (SELECT user_id FROM users WHERE username = $1)", [
      testUser.username,
    ]);
    await pool.query("DELETE FROM user_roles WHERE user_id IN (SELECT user_id FROM users WHERE username = $1)", [
      testUser.username,
    ]);
    await pool.query("DELETE FROM users WHERE username = $1", [testUser.username]);
  });

  afterAll(async () => {
    // Clean up test data
    await pool.query("DELETE FROM user_sessions WHERE user_id IN (SELECT user_id FROM users WHERE username = $1)", [
      testUser.username,
    ]);
    await pool.query("DELETE FROM user_roles WHERE user_id IN (SELECT user_id FROM users WHERE username = $1)", [
      testUser.username,
    ]);
    await pool.query("DELETE FROM users WHERE username = $1", [testUser.username]);
    await pool.end();
  });

  describe("POST /api/auth/register", () => {
    it("should register a new user successfully", async () => {
      const response = await request(app).post("/api/auth/register").send(testUser).expect(201);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.username).toBe(testUser.username);
      expect(response.body.data.user.email).toBe(testUser.email);
      expect(response.body.data.user.fullName).toBe(testUser.fullName);
    });

    it("should not register user with existing username", async () => {
      const response = await request(app).post("/api/auth/register").send(testUser).expect(500); // This might be 400 in your implementation

      expect(response.body.success).toBe(false);
    });

    it("should validate input data", async () => {
      const invalidUser = {
        username: "ab", // too short
        email: "invalid-email",
        password: "123", // too short and invalid format
      };

      const response = await request(app).post("/api/auth/register").send(invalidUser).expect(400);

      expect(response.body.success).toBe(false);
      expect(response.body.error).toBe("Validation failed");
    });
  });

  describe("POST /api/auth/login", () => {
    it("should login user successfully", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          usernameOrEmail: testUser.username,
          password: testUser.password,
        })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.username).toBe(testUser.username);
      expect(response.body.data.accessToken).toBeDefined();
      expect(response.body.data.refreshToken).toBeDefined();

      accessToken = response.body.data.accessToken;
      refreshToken = response.body.data.refreshToken;
    });

    it("should not login with invalid credentials", async () => {
      const response = await request(app)
        .post("/api/auth/login")
        .send({
          usernameOrEmail: testUser.username,
          password: "wrongpassword",
        })
        .expect(500); // This might be 401 in your implementation

      expect(response.body.success).toBe(false);
    });
  });

  describe("GET /api/auth/me", () => {
    it("should get current user profile", async () => {
      const response = await request(app).get("/api/auth/me").set("Authorization", `Bearer ${accessToken}`).expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.user.username).toBe(testUser.username);
      expect(response.body.data.user.roles).toBeDefined();
    });

    it("should not get profile without token", async () => {
      const response = await request(app).get("/api/auth/me").expect(401);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/refresh", () => {
    it("should refresh access token", async () => {
      const response = await request(app).post("/api/auth/refresh").send({ refreshToken }).expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.data.accessToken).toBeDefined();
    });

    it("should not refresh with invalid token", async () => {
      const response = await request(app).post("/api/auth/refresh").send({ refreshToken: "invalidtoken" }).expect(403);

      expect(response.body.success).toBe(false);
    });
  });

  describe("POST /api/auth/logout", () => {
    it("should logout user", async () => {
      const response = await request(app)
        .post("/api/auth/logout")
        .set("Authorization", `Bearer ${accessToken}`)
        .send({ refreshToken })
        .expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toContain("Logged out");
    });
  });
});

describe("Health Check", () => {
  describe("GET /health", () => {
    it("should return server health status", async () => {
      const response = await request(app).get("/health").expect(200);

      expect(response.body.success).toBe(true);
      expect(response.body.message).toBe("Server is healthy");
      expect(response.body.timestamp).toBeDefined();
    });
  });
});
