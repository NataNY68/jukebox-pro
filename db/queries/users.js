import db from "#db/client";

export const createUser = async ({ username, password }) => {
  const sql = `INSERT INTO users (username, password)
VALUES ($1, $2) RETURNING *`;

  const {
    rows: [createdUser],
  } = await db.query(sql, [username, password]);
  return createdUser;
};

export const getUserById = async (userId) => {
  const sql = `SELECT *
FROM users
WHERE ID = $1`;

  const {
    rows: [userById],
  } = await db.query(sql, [userId]);
  return userById;
};

export const getUserByUsername = async (username) => {
  const sql = `SELECT * FROM users 
  WHERE username = $1`;

  const {
    rows: [foundUser],
  } = await db.query(sql, [username]);
  return foundUser;
};
