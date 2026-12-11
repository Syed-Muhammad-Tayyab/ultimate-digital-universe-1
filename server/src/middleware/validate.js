/** Validate req[source] against a zod schema and replace it with the parsed value. */
export const validate = (schema, source = 'body') => (req, _res, next) => {
  const parsed = schema.safeParse(req[source] ?? {});
  if (!parsed.success) return next(parsed.error);
  if (source === 'query') req.validQuery = parsed.data;
  else req[source] = parsed.data;
  next();
};
