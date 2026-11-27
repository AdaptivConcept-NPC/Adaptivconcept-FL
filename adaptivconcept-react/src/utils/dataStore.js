/**
 * Data Storage Utility
 * Handles fetching dynamic content from Netlify Blobs via the Admin API
 * when an admin session is active, with automatic fallback to local JSON stubs.
 */

import projectsLocal from "../data/projects.json";
import blogLocal from "../data/blog-posts.json";

const API_BASE = "/.netlify/functions/admin";

const fetchAdminStubs = async () => {
  const adminCode =
    typeof window !== "undefined" ? localStorage.getItem("admin_code") : null;
  if (!adminCode) return null;

  try {
    const res = await fetch(`${API_BASE}/stubs`, {
      headers: { "x-admin-code": adminCode },
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) return null;
    return await res.json();
  } catch {
    return null;
  }
};

export const getProjects = async () => {
  const data = await fetchAdminStubs();
  return data?.projects || projectsLocal;
};

export const getBlogPosts = async () => {
  const data = await fetchAdminStubs();
  return data?.blog || blogLocal;
};

export const getLinks = async () => {
  const adminCode =
    typeof window !== "undefined" ? localStorage.getItem("admin_code") : null;
  if (!adminCode) return [];

  try {
    const res = await fetch(`${API_BASE}/links`, {
      headers: { "x-admin-code": adminCode },
    });
    const contentType = res.headers.get("content-type") || "";
    if (!res.ok || !contentType.includes("application/json")) return [];
    return await res.json();
  } catch {
    return [];
  }
};
