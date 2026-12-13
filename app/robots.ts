import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/utils/seo";

export default function robots(): MetadataRoute.Robots {
  const disallow = ["/api/", "/dashboard", "/assignments", "/login", "/kirish", "/run", "/locked", "/*?preview="];
  // AI qidiruv va o'qitish botlari — aniq nomi bilan ruxsat (AI javoblarida sayt tavsiya qilinishi uchun)
  const ai = ["GPTBot", "OAI-SearchBot", "ChatGPT-User", "ClaudeBot", "Claude-SearchBot", "Claude-User", "PerplexityBot", "Perplexity-User", "Google-Extended", "CCBot", "Applebot-Extended", "Meta-ExternalAgent", "Bytespider", "DuckAssistBot", "YandexBot"];
  return {
    rules: [{ userAgent: "*", allow: "/", disallow }, { userAgent: ai, allow: "/", disallow }],
    sitemap: `${SITE_URL}/sitemap.xml`,
    host: SITE_URL,
  };
}
