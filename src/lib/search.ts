import { Raw } from "typeorm";

const FROM = "áàâãäéèêëíìîïóòôõöúùûüçñÁÀÂÃÄÉÈÊËÍÌÎÏÓÒÔÕÖÚÙÛÜÇÑ";
const TO = "aaaaaeeeeiiiiooooouuuucnaaaaaeeeeiiiiooooouuuucn";

const normalize = (value: string) =>
  value.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

/** Escapa curingas do LIKE para que "%" e "_" digitados sejam literais. */
const escapeLike = (value: string) => value.replace(/[\\%_]/g, (ch) => `\\${ch}`);

/**
 * Busca "contém" que ignora maiúsculas e acentos ("cafe" encontra "Café"),
 * sem depender da extensão unaccent do PostgreSQL.
 */
export function containsInsensitive(term: string) {
  return Raw((alias) => `lower(translate(${alias}, :accFrom, :accTo)) LIKE :term`, {
    accFrom: FROM,
    accTo: TO,
    term: `%${escapeLike(normalize(term))}%`,
  });
}
