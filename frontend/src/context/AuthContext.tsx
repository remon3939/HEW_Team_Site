import React, { createContext, useContext, useEffect, useMemo, useState } from "react";
import axios from "axios";

// （バックエンドURLは services/api と同じに統一） ===
const API_BASE_URL = "http://localhost:8000/api";


// （ログイン中ユーザーの型） ===
export type AuthUser = {
  studentId: string;     // 学籍番号（Djangoの username に入ってる想定）
  displayName: string;   // ユーザー名（Djangoの first_name に入ってる想定）
};


// === （Contextで配る中身の型） ===
type AuthContextValue = {
    user: AuthUser | null;
    isLoggedIn: boolean;
    loading: boolean;

    refreshMe: () => Promise<void>;
    login: (studentId: string, password: string) => Promise<void>;
    register: (studentId: string, username: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
};


// === （Context本体） ===
const AuthContext = createContext<AuthContextValue | undefined>(undefined);

// === （Cookieからcsrftokenを読む） ===
const getCookie = (name: string): string | null => {
    const match = document.cookie
    .split(";")
    .map((v) => v.trim())
    .find((v) => v.startsWith(`${name}=`));
    if (!match) return null;
    return decodeURIComponent(match.substring(name.length + 1));
};

// === （axios：Auth用。Cookie送るため withCredentials をON） ===
const authApi = axios.create({
    baseURL: API_BASE_URL,
    headers: { "Content-Type": "application/json" },
  withCredentials: true, // ★ sessionid/csrftoken を送る
});

export const AuthProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
    const [user, setUser] = useState<AuthUser | null>(null);
    const [loading, setLoading] = useState(true);

    const isLoggedIn = !!user;

  // === （/api/auth/csrf/ を叩いて csrftoken を用意） ===
    const warmupCsrf = async () => {
    try {
        await authApi.get("/auth/csrf/");
    } catch {
      // 失敗しても致命的ではないので無視
    }
    };

  // === （/api/auth/me/：ログイン状態を取得して user を更新） ===
    const refreshMe = async () => {
    try {
        const res = await authApi.get("/auth/me/");
        const data = res.data;

        if (data?.ok) {
            setUser({
                studentId: data.studentId || "",
                displayName: data.displayName || "",
        });
        } else {
            setUser(null);
        }
    } catch {
        setUser(null);
    }
    };

  // === （ログイン：学籍番号 + パスワード） ===
    const login = async (studentId: string, password: string) => {
    const res = await authApi.post("/auth/login/", {
        username: studentId,
        password,
    });

    const data = res.data;
    if (!data?.ok) {
        throw new Error(data?.error || "ログイン失敗");
    }

    setUser({
        studentId: data.studentId || studentId,
        displayName: data.displayName || "",
    });
    };

  // === （新規登録：学籍番号 + ユーザー名 + パスワード） ===
    const register = async (studentId: string, username: string, password: string) => {
    const res = await authApi.post("/auth/register/", {
        studentId,
        username,
        password,
    });

    const data = res.data;
    if (!data?.ok) {
        throw new Error(data?.error || "登録失敗");
    }

    setUser({
        studentId: data.studentId || studentId,
        displayName: data.displayName || username,
    });
    };

  // === （ログアウト） ===
    const logout = async () => {
    const csrftoken = getCookie("csrftoken") || "";

    const res = await authApi.post(
        "/auth/logout/",
        {},
        {
        headers: csrftoken ? { "X-CSRFToken": csrftoken } : undefined,
        }
    );

    const data = res.data;
    if (!data?.ok) {
        throw new Error(data?.error || "ログアウト失敗");
    }

    setUser(null);
    };

  // === （アプリ起動時に：CSRF準備→me確認） ===
    useEffect(() => {
        (async () => {
            setLoading(true);
            await warmupCsrf();
            await refreshMe();
            setLoading(false);
    })();
    }, []);

    const value = useMemo<AuthContextValue>(
        () => ({
            user,
            isLoggedIn,
            loading,
            refreshMe,
            login,
            register,
            logout,
    }),
    [user, isLoggedIn, loading]
    );

    return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

// === （どこからでも呼べる hook） ===
export const useAuth = (): AuthContextValue => {
    const ctx = useContext(AuthContext);
    if (!ctx) {
    throw new Error("useAuth は AuthProvider の内側で使ってください");
    }
    return ctx;
};