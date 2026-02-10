import express from "express";
const router = express.Router();
export default router;

import bcrypt from "bcrypt";
import requireBody from "#middleware/requireBody";
import { createUser, getUserByUsername } from "#db/queries/users";
import { createToken } from "#utils/jwt";

/* POST /users/register
- sends 400 if request body is missing username or password
- creates a new user with the provided credentials
- make sure passwords are hashed!
- creates and sends a token with the ID of the created user*/
router.post(
  "/register",
  requireBody(["username", "password"]),
  async (req, res, next) => {
    try {
      const { username, password } = req.body;

      const hashedPassword = await bcrypt.hash(password, 10);
      const registeredUser = await createUser({
        username,
        password: hashedPassword,
      });

      const token = createToken({ id: registeredUser.id });

      res.status(201).send(token);
    } catch (error) {
      next(error);
    }
  },
);

/* POST /users/login
  - sends 400 if request body is missing username or password
  - sends a token if the provided credentials are valid */
router.post(
  "/login",
  requireBody(["username", "password"]),
  async (req, res, next) => {
    try {
      const { username, password } = req.body;
      const foundUser = await getUserByUsername(username);
      if (!foundUser) {
        return res.status(401).send("Invalid credentials.");
      }

      const isPasswordMatch = await bcrypt.compare(
        password,
        foundUser.password,
      );
      if (!isPasswordMatch) {
        return res.status(401).send("Invalid credentials.");
      }

      const token = createToken({ id: foundUser.id });

      res.status(200).send(token);
    } catch (error) {
      next(error);
    }
  },
);
