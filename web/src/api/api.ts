import { navigate } from "../lib/navigate"
import type { Image } from "../lib/model"

export interface LoginRequest {
  username: string,
  password: string
}

export interface LoginResponse {
  code: number,
  msg: string,
  token: string
}

export async function login(req: LoginRequest) {
  console.log(req)
  let res = await fetch("/api/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
    },
    body: JSON.stringify(req)
  })
  if (!res.ok) {
    const errorBody = await res.text();
    throw new Error(`[error] status: ${res.status}, body: ${errorBody}`);
  }
  navigate("/")
  return await res.json() as LoginResponse
}

export interface UploadRequest {
  content: string,
  name: string,
  extension: string,
  public: boolean,
  checking: boolean,
}

export interface UploadResponse {
  code: number,
  msg: string,
  id: string,
}

export async function upload(req: UploadRequest) {
  let token = localStorage.getItem("token");

  if (!token) {
    navigate("/login")
    throw "no auth"
  }

  let res = await fetch("/api/upload", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(req)
  })

  if (!res.ok) {
    let detail = (await res.json())["detail"];
    if (detail == "invalid auth") {
      navigate("/login")
    }
    throw detail
  }

  return await res.json() as UploadResponse
}


interface SearchQuery {
  id?: string,
  name?: string,
  extension?: string
  public?: boolean,
  checking?: boolean,
  bin?: boolean,
}

interface SearchResponse {
  code: number,
  msg: string,
  images: Image[],
}

async function searchByParams(searchParams: URLSearchParams) {
  let token = localStorage.getItem("token");

  let res = await fetch(`/api/search?${searchParams.toString()}`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
  })

  if (!res.ok) {
    {
      let detail = (await res.json())["detail"];
      if (detail == "invalid auth") {
        navigate("/login")
      }
      throw detail
    }
  }

  return await res.json() as SearchResponse
}

export async function search(query: SearchQuery) {
  const searchParams = new URLSearchParams();
  Object.entries(query).forEach(([key, value]) => {
    if (value !== undefined && value !== null) {
      searchParams.append(key, value);
    }
  });
  return await searchByParams(searchParams)
}

export async function searchByString(str: string) {
  const searchParams = new URLSearchParams(str);
  return await searchByParams(searchParams)
}

export interface DeleteRequest {
  id: string
}

export interface DeleteResponse {
  code: number,
  msg: string
}


export const del = async (req: DeleteRequest) => {
  let token = localStorage.getItem("token");

  if (!token) {
    navigate("/login")
    throw "no auth"
  }

  let res = await fetch("/api/delete", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(req)
  })

  if (!res.ok) {
    let detail = (await res.json())["detail"];
    if (detail == "invalid auth") {
      navigate("/login")
    }
    throw detail
  }

  return await res.json() as DeleteResponse
}

interface UpdateRequest {
  id: string,
  name?: string,
  public?: boolean
  checking?: boolean
  bin?: boolean
}

interface UpdateResponse {
  code: number,
  msg: string,
}

export async function update(req: UpdateRequest) {
  let token = localStorage.getItem("token");

  if (!token) {
    navigate("/login")
    throw "no auth"
  }

  let res = await fetch("/api/update", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
    body: JSON.stringify(req)
  })

  if (!res.ok) {
    let detail = (await res.json())["detail"];
    if (detail == "invalid auth") {
      navigate("/login")
    }
    throw detail
  }

  return await res.json() as UpdateResponse
}

interface UserInfoResponse {
  code: number,
  msg: string,
  logined: boolean,
  username?: string,
}

export async function userinfo() {
  let token = localStorage.getItem("token");
  let res = await fetch(`/api/userinfo`, {
    method: "GET",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${token}`
    },
  })
  // this api always send 200
  return await res.json() as UserInfoResponse
}
