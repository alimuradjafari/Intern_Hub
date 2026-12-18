export function validate(schema) {
  return (req, res, next) => {
    const result = schema.safeParse(req.body);

    if (!result.success) {
      const errors = result.error.issues.map(
        (issue) => ({
          field: issue.path.join(".") || "body",

          message:
            issue.code === "unrecognized_keys"
              ? "Unexpected fields in the request."
              : issue.message,
        }),
      );

      return res.status(400).json({
        success: false,
        errors,
      });
    }

    req.validated = result.data;

    next();
  };
}