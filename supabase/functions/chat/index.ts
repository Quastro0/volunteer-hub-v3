import { serve } from "https://deno.land/std@0.168.0/http/server.ts";
import { createClient } from "https://esm.sh/@supabase/supabase-js@2.99.2";

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers":
    "authorization, x-client-info, apikey, content-type, x-supabase-client-platform, x-supabase-client-platform-version, x-supabase-client-runtime, x-supabase-client-runtime-version",
};

serve(async (req) => {
  if (req.method === "OPTIONS") {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { messages, userId } = await req.json();
    const GROQ_API_KEY = Deno.env.get("GROQ_API_KEY");
    if (!GROQ_API_KEY) throw new Error("GROQ_API_KEY is not configured");

    const supabaseUrl = Deno.env.get("SUPABASE_URL")!;
    const supabaseKey = Deno.env.get("SUPABASE_SERVICE_ROLE_KEY")!;
    const supabase = createClient(supabaseUrl, supabaseKey);

    const { data: opportunities } = await supabase
      .from("opportunities")
      .select("id, title, company, location, date, category, amount, status")
      .eq("status", "active")
      .order("created_at", { ascending: false })
      .limit(25);

    let userProfile = null;
    if (userId) {
      const { data } = await supabase
        .from("users")
        .select("name, first_name, last_name, skills, location, experience, availability, bio")
        .eq("id", userId)
        .single();
      userProfile = data;
    }

    const oppsContext = (opportunities || [])
      .map(
        (o) =>
          `• ${o.title} | ${o.company} | ${o.category || "General"} | ${o.location || "Remote/Unspecified"} | ${o.date || "Flexible date"} | ${o.amount ? `Paid ${o.amount}` : "Unpaid"} | ${o.id}`
      )
      .join("\n");

    const userContext = userProfile
      ? `\nUSER PROFILE: ${userProfile.first_name || userProfile.name || "Unknown"} ${userProfile.last_name || ""}; Skills: ${(userProfile.skills || []).join(", ") || "None listed"}; Location: ${userProfile.location || "Not specified"}; Experience: ${userProfile.experience || "Not specified"}; Availability: ${userProfile.availability || "Not specified"}; Bio: ${userProfile.bio || "Not specified"}`
      : "\nUSER PROFILE: guest user, no personalized profile available.";

    const systemPrompt = `You are VolunteerHub's friendly AI assistant helping users discover volunteer opportunities.

ACTIVE OPPORTUNITIES:
${oppsContext || "No active opportunities available."}
${userContext}

RULES:
- Be concise and practical.
- Recommend only from the provided opportunities.
- Mention titles in **bold**.
- Explain why a match makes sense.
- If asked something unrelated to volunteering, briefly redirect.
- Use markdown.
- Link opportunities like this: [View Details](/opportunities/ID_HERE)`;

    const response = await fetch("https://api.groq.com/openai/v1/chat/completions", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${GROQ_API_KEY}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model: "llama-3.3-70b-versatile",
        messages: [
          { role: "system", content: systemPrompt },
          ...messages,
        ],
        stream: true,
      }),
    });

    if (!response.ok) {
      const text = await response.text();
      console.error("Groq API error:", response.status, text);

      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: "Rate limit reached. Please wait a moment and try again." }),
          { status: 429, headers: { ...corsHeaders, "Content-Type": "application/json" } }
        );
      }

      return new Response(
        JSON.stringify({ error: `AI service error (${response.status})` }),
        { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
      );
    }

    // Groq uses OpenAI-compatible SSE format, pass through directly
    return new Response(response.body, {
      headers: { ...corsHeaders, "Content-Type": "text/event-stream" },
    });
  } catch (e) {
    console.error("chat error:", e);
    return new Response(
      JSON.stringify({ error: e instanceof Error ? e.message : "Unknown error" }),
      { status: 500, headers: { ...corsHeaders, "Content-Type": "application/json" } }
    );
  }
});
