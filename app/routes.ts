import { type RouteConfig, index, route, layout } from "@react-router/dev/routes";

export default [
  index("routes/home.tsx"),
  route("login", "routes/login.tsx"),
  route("register", "routes/register.tsx"),
  route("game", "routes/game.tsx"),
  route("leaderboard", "routes/leaderboard.tsx"),
  route("profile", "routes/profile.tsx"),
  route("admin", "routes/admin.tsx", [
    index("routes/admin/dashboard.tsx"),
    route("users", "routes/admin/users.tsx"),
    route("analytics", "routes/admin/analytics.tsx"),
    route("settings", "routes/admin/settings.tsx"),
    route("logs", "routes/admin/logs.tsx"),
    route("backup", "routes/admin/backup.tsx"),
  ]),
] satisfies RouteConfig;
