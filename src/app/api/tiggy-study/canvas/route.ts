import { NextRequest, NextResponse } from "next/server";

import { EncryptJWT, jwtDecrypt } from "jose";

import { getAccount } from "@/lib/account/server";

const path = "/api/tiggy-study/canvas";
const options = {
  path,
  httpOnly: true,
  secure: true,
  sameSite: "lax" as const,
  maxAge: 600,
};
const response = (data: unknown, status = 200) =>
  NextResponse.json(data, {
    status,
    headers: { "Cache-Control": "private, no-store" },
  });
export async function GET(req: NextRequest) {
  const account = await getAccount();
  if (!account || account.profile?.banned) return response([], 401);
  const {
    CANVAS_ORIGIN: base,
    TIGGY_ORIGIN: site,
    CANVAS_CLIENT_ID: client_id,
    CANVAS_CLIENT_SECRET: secret,
  } = process.env;
  if (
    !base ||
    !site ||
    !client_id ||
    !secret ||
    ![site, base].every(
      (u) => u.startsWith("https://") && new URL(u).origin === u,
    )
  )
    return response([], 503);
  const redirect_uri = site + path;
  const query = req.nextUrl.searchParams;
  const key = new Uint8Array(
    await crypto.subtle.digest(
      "SHA-256",
      new TextEncoder().encode("tiggy-canvas:" + secret),
    ),
  );
  const seal = (value: string, type: string) =>
    new EncryptJWT({ value })
      .setProtectedHeader({ alg: "dir", enc: "A256GCM" })
      .setSubject(account.id)
      .setAudience(type)
      .setExpirationTime("10m")
      .encrypt(key);
  async function read(type: string) {
    const { payload } = await jwtDecrypt(
      req.cookies.get(type)?.value || "",
      key,
      { subject: account!.id, audience: type },
    );
    if (typeof payload.value !== "string") throw Error();
    return payload.value;
  }
  try {
    if (query.has("start")) {
      const state = crypto.randomUUID();
      const params = new URLSearchParams({
        client_id,
        response_type: "code",
        redirect_uri,
        state,
      });
      const out = NextResponse.redirect(base + "/login/oauth2/auth?" + params);
      out.cookies.set("tiggy-state", await seal(state, "tiggy-state"), options);
      return out;
    }
    if (query.has("code")) {
      if (query.get("state") !== (await read("tiggy-state")))
        return response([], 403);
      const res = await fetch(base + "/login/oauth2/token", {
        method: "POST",
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(15000),
        body: new URLSearchParams({
          grant_type: "authorization_code",
          client_id,
          client_secret: secret,
          redirect_uri,
          code: query.get("code")!,
        }),
      });
      if (!res.ok) throw Error();
      const { access_token } = await res.json();
      if (typeof access_token !== "string") throw Error();
      const out = NextResponse.redirect(
        site + "/tiggy-study/index.html?canvas=1",
      );
      out.cookies.set("tiggy-state", "", { ...options, maxAge: 0 });
      out.cookies.set(
        "tiggy-session",
        await seal(access_token, "tiggy-session"),
        options,
      );
      return out;
    }
    const token = await read("tiggy-session");
    const course = query.get("course"),
      file = query.get("file");
    if ([course, file].some((x) => x !== null && !/^\d{1,20}$/.test(x)))
      return response([], 400);
    const endpoint = file
      ? "/files/" + file
      : course
        ? "/courses/" + course + "/files"
        : "/courses";
    const page = Number(query.get("page") || 1);
    if (!Number.isSafeInteger(page) || page < 1 || page > 1000)
      return response([], 400);
    const result = await fetch(
      base + "/api/v1" + endpoint + "?per_page=100&page=" + page,
      {
        headers: { Authorization: "Bearer " + token },
        cache: "no-store",
        redirect: "error",
        signal: AbortSignal.timeout(15000),
      },
    );
    if (!result.ok) return response([], result.status);
    const json = await result.json();
    if (!file)
      return response({
        more: result.headers.get("link")?.includes('rel="next"'),
        items: json.map(
          (v: { id: number; name: string; display_name: string }) => ({
            id: v.id,
            name: v.display_name || v.name,
          }),
        ),
      });
    const url = new URL(json.url);
    if (
      url.origin !== base ||
      !url.pathname.endsWith("/files/" + file + "/download")
    )
      return response([], 403);
    let download = await fetch(url, {
      redirect: "manual",
      cache: "no-store",
      signal: AbortSignal.timeout(20000),
    });
    if (download.status === 302 || download.status === 303) {
      const dest = new URL(download.headers.get("location")!, url);
      if (
        dest.protocol !== "https:" ||
        !process.env.CANVAS_FILE_HOSTS?.split(",").includes(dest.host)
      )
        return response([], 403);
      download = await fetch(dest, {
        redirect: "error",
        cache: "no-store",
        signal: AbortSignal.timeout(20000),
      });
    }
    const size = Number(download.headers.get("content-length"));
    if (
      !download.ok ||
      !size ||
      size > 12000000 ||
      download.headers.get("content-type")?.includes("text/html")
    )
      return response([], 422);
    return new Response(download.body, {
      headers: {
        "Content-Type": "application/octet-stream",
        "Content-Disposition": "attachment",
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return response(
      { error: "Reconnect Canvas or check institution access." },
      403,
    );
  }
}
