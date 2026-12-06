
export async function onRequestPost({ request, env }) {
  try {
    const data = await request.json();

    if (!env.APPS_SCRIPT_URL || !env.SHARED_SECRET) {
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

    const result = await response.json();

    if (!result.success) {
      return Response.json(
        { success: false, message: "Application could not be processed." },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      message: "Application received."
    });

  } catch (error) {
    return Response.json(
      { success: false, message: "Submission failed. Please try again." },
      { status: 500 }
    );
  }
}
