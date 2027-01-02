// Only operator-provisioned destinations can receive OAuth redirects or tokens.
export function configs(raw) {
  try {
    const list = JSON.parse(raw);
    if (!Array.isArray(list)) return [];
    return list.filter((c) => {
      try {
        return (
          /^[a-z0-9-]{1,60}$/.test(c.id) &&
          typeof c.name === "string" &&
          c.name &&
          ["blackboard", "brightspace", "moodle", "canvas"].includes(c.type) &&
          typeof c.clientId === "string" &&
          c.clientId &&
          typeof c.secret === "string" &&
          c.secret &&
          c.origin.startsWith("https://") &&
          new URL(c.origin).origin === c.origin &&
          list.filter((v) => v?.id === c.id).length === 1
        );
      } catch {
        return false;
      }
    });
  } catch {
    return [];
  }
}

export function endpoints(c) {
  if (c.type === "moodle")
    return {
      auth: c.origin + "/local/oauth2/login.php",
      token: c.origin + "/local/oauth2/token.php",
    };
  if (c.type === "blackboard")
    return {
      auth: c.origin + "/learn/api/public/v1/oauth2/authorizationcode",
      token: c.origin + "/learn/api/public/v1/oauth2/token",
    };
  if (c.type === "brightspace")
    return {
      auth: "https://auth.brightspace.com/oauth2/auth",
      token: "https://auth.brightspace.com/core/connect/token",
    };
  return {
    auth: c.origin + "/login/oauth2/auth",
    token: c.origin + "/login/oauth2/token",
  };
}

export function contents(type, data) {
  if (type === "moodle")
    return data
      .filter((s) => s.uservisible !== false)
      .flatMap((s) => s.modules || [])
      .filter((m) => m.uservisible !== false)
      .flatMap((m) => m.contents || [])
      .filter((f) => f.type === "file" && f.fileurl)
      .map((f) => ({ id: f.fileurl, name: f.filename }));
  const result = [];
  function visit(node) {
    for (const topic of node.Topics || []) {
      const name = decodeURIComponent(
        (topic.Url || topic.URL || "").split("?")[0].split("/").pop(),
      );
      if (name && topic.TopicId != null)
        result.push({ id: String(topic.TopicId), name });
    }
    for (const child of node.Modules || []) visit(child);
  }
  visit(data);
  return result;
}
