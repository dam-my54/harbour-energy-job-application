export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();

    if (!env.APPS_SCRIPT_URL || !env.SHARED_SECRET) {
      console.error("Missing Cloudflare environment variables.");

      return Response.json(
        { success: false, message: "Server configuration missing." },
        { status: 500 }
      );
    }

    if (!data.fields || !Array.isArray(data.files)) {
      return Response.json(
        { success: false, message: "Invalid application data." },
        { status: 400 }
      );
    }

    const response = await fetch(env.APPS_SCRIPT_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/json"
      },
      body: JSON.stringify({
        ...data,
        secret: env.SHARED_SECRET
      }),
      redirect: "follow"
    });

    const responseText = await response.text();

    let result;

    try {
      result = JSON.parse(responseText);
    } catch (error) {
      console.error(
        "Apps Script returned a non-JSON response:",
        response.status,
        responseText.slice(0, 500)
      );

      return Response.json(
        {
          success: false,
          message: "Google Apps Script returned an invalid response."
        },
        { status: 502 }
      );
    }

    if (!response.ok || !result.success) {
      console.error(
        "Apps Script processing error:",
        response.status,
        result.message || result.error || "Unknown error"
      );

      return Response.json(
        {
          success: false,
          message: result.message || result.error || "Application processing failed."
        },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      message: "Application received successfully."
    });

  } catch (error) {
    console.error("Cloudflare submission error:", error.message);

    return Response.json(
      {
        success: false,
        message: "Submission failed. Please try again."
      },
      { status: 500 }
    );
  }
        }
