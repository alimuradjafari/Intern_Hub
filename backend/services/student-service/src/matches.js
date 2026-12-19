import "dotenv/config";

export async function rank(skills, roles) {
  const studentSkills = new Set(
    skills.map((skill) => skill.toLowerCase()),
  );

  const local = roles.map((role) => {
    const matchingSkills = role.skills.filter(
      (skill) =>
        studentSkills.has(skill.toLowerCase()),
    );

    const match = role.skills.length
      ? Math.round(
          (matchingSkills.length /
            role.skills.length) *
            100,
        )
      : 0;

    return {
      ...role,
      match,
      source: "skills",
    };
  });

  if (
    !process.env.MATCH_URL ||
    !skills.length ||
    !roles.length
  ) {
    return local;
  }

  try {
    const response = await fetch(
      process.env.MATCH_URL,
      {
        method: "POST",

        redirect: "error",

        signal: AbortSignal.timeout(3500),

        headers: {
          "Content-Type": "application/json",

          ...(process.env.MATCH_KEY
            ? {
                Authorization:
                  "Bearer " + process.env.MATCH_KEY,
              }
            : {}),
        },

        body: JSON.stringify({
          skills,

          roles: roles.map(
            ({ _id, title, skills }) => ({
              id: _id,
              title,
              skills,
            }),
          ),
        }),
      },
    );

    if (!response.ok) {
      return local;
    }

    const { matches } = await response.json();

    return local.map((role) => {
      const result = matches.find(
        (item) => item.id === role._id,
      );

      if (
        Number.isFinite(result?.score) &&
        result.score >= 0 &&
        result.score <= 100
      ) {
        return {
          ...role,
          match: Math.round(result.score),
          source: "agent",
        };
      }

      return role;
    });
  } catch {
    return local;
  }
}
