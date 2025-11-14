import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";
dotenv.config();

const ACCESS_SECRET = process.env.JWT_ACCESS_SECRET!;
const REFRESH_SECRET = process.env.JWT_REFRESH_SECRET!;
const ACCESS_EXPIRES = process.env.ACCESS_TOKEN_EXPIRES_IN || "15m";
const REFRESH_EXPIRES = process.env.REFRESH_TOKEN_EXPIRES_IN || "30d";

// Define e exporta a função assíncrona hashPassword que recebe uma senha em texto claro (password).
export async function hashPassword(password: string) {
  // Gera um salt (um valor aleatório) usando bcrypt.genSalt
  const salt = await bcrypt.genSalt(10);
  // Hasheia (criptografa) a senha usando o salt gerado e retorna o hash resultante.
  return bcrypt.hash(password, salt);
}

// exporta 'comparePassword' que recebe uma senha em texto claro e o hash armazenado no banco de dados.
export async function comparePassword(password: string, hash: string) {
  //Compara a senha em texto claro com o hash. O bcrypt usa o salt embutido no hash para fazer a comparação. Retorna true se a senha for válida e false caso contrário.
  return bcrypt.compare(password, hash);
}

// Assina (cria) um Access Token usando: o payload, a chave secreta ACCESS_SECRET e a opção de expiração expiresIn (definida anteriormente). O token assinado é retornado.
export function signAccessToken(payload: object) {
  return jwt.sign(payload, ACCESS_SECRET, { expiresIn: ACCESS_EXPIRES });
}

// Assina (cria) um Refresh Token usando: o payload, a chave secreta REFRESH_SECRET e a opção de expiração expiresIn. O token assinado é retornado.
export function signRefreshToken(payload: object) {
  return jwt.sign(payload, REFRESH_SECRET, { expiresIn: REFRESH_EXPIRES });
}

// Verifica se o Access Token é válido (se não foi adulterado e se não está expirado) usando a chave secreta ACCESS_SECRET. Se for válido, retorna o payload decodificado; caso contrário, lança um erro.
export function verifyAccessToken(token: string) {
  return jwt.verify(token, ACCESS_SECRET);
}

// Verifica se o Refresh Token é válido usando a chave secreta REFRESH_SECRET. Retorna o payload decodificado ou lança um erro.
export function verifyRefreshToken(token: string) {
  return jwt.verify(token, REFRESH_SECRET);
}
