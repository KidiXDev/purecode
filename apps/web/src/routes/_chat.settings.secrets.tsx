import { createFileRoute, redirect } from "@tanstack/react-router";

export const Route = createFileRoute("/_chat/settings/secrets")({
  beforeLoad: () => {
    throw redirect({ to: "/settings", replace: true });
  },
});
