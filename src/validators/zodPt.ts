import { z, ZodIssueCode } from "zod";

/** Mensagens padrão do Zod em português (as mensagens específicas dos schemas têm prioridade). */
z.setErrorMap((issue, ctx) => {
  switch (issue.code) {
    case ZodIssueCode.invalid_type:
      if (issue.received === "undefined") return { message: "Campo obrigatório" };
      return { message: issue.expected === "number" ? "Informe um número" : "Tipo de dado inválido" };
    case ZodIssueCode.too_small:
      return { message: issue.type === "string" ? `Informe ao menos ${issue.minimum} caractere(s)` : `Valor mínimo: ${issue.minimum}` };
    case ZodIssueCode.too_big:
      return { message: issue.type === "string" ? `Informe no máximo ${issue.maximum} caracteres` : `Valor máximo: ${issue.maximum}` };
    case ZodIssueCode.not_finite:
      return { message: "Informe um número válido" };
    case ZodIssueCode.invalid_string:
      return { message: "Formato inválido" };
    default:
      return { message: ctx.defaultError };
  }
});
