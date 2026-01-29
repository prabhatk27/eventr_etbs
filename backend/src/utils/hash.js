import bcrypt from "bcryptjs";

export const hashPassword = async (plainPassword) => {
  const saltRounds = 10; // industry standard
  return await bcrypt.hash(plainPassword, saltRounds);
};

export const comparePassword = async (plainPassword, hash) => {
  return await bcrypt.compare(plainPassword, hash);
};
