import React, { useEffect, useState } from "react";
import { base44 } from "@/api/base44Client";
import { useAuth } from "@/lib/AuthContext";
import AccessBlockedScreen from "@/components/access/AccessBlockedScreen";

export default function AccessLockGate({ children }) {
  const { user } = useAuth();
  const [lock, setLock] = useState(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) {
      setLoaded(true);
      return;
    }
    let active = true;
    base44.functions.invoke("getSystemLock", {})
      .then((res) => {
        if (active) setLock(res?.data?.lock || null);
      })
      .catch(() => {
        if (active) setLock(null);
      })
      .finally(() => {
        if (active) setLoaded(true);
      });
    return () => { active = false; };
  }, [user]);

  if (!user || !loaded) return children;
  if (!lock?.is_locked) return children;

  const email = String(user.email || "").trim().toLowerCase();
  const allowedEmails = (lock.allowed_emails || []).map((item) => String(item).trim().toLowerCase());
  if (email && allowedEmails.includes(email)) return children;

  const isAdmin = user.role === "admin" || user.custom_role === "admin";
  if (lock.allow_admins && isAdmin) return children;

  return <AccessBlockedScreen lock={lock} />;
}