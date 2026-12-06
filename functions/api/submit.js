
export async function onRequestPost({ request }) {
  try {
    const data = await request.json();

    if (!data.fields || !Array.isArray(data.files)) {
      return Response.json(
        { success: false, message: "Invalid application data." },
        { status: 400 }
      );
    }

    const formData = new FormData();

    for (const [key, value] of Object.entries(data.fields)) {
      formData.append(key, String(value));
    }

    formData.append(
      "_subject",
      "New Harbour Energy Job Application"
    );

    formData.append(
      "_replyto",
      data.fields.email || ""
    );

    for (const file of data.files) {
      const binary = atob(file.data);
      const bytes = new Uint8Array(binary.length);

      for (let i = 0; i < binary.length; i++) {
        bytes[i] = binary.charCodeAt(i);
      }

      const blob = new Blob([bytes], {
        type: file.mimeType || "application/octet-stream"
      });

      formData.append("documents", blob, file.name);
    }

    if (data.signature) {
      const signatureParts = data.signature.split(",");
      const signatureBinary = atob(signatureParts[1]);
      const signatureBytes = new Uint8Array(signatureBinary.length);

      for (let i = 0; i < signatureBinary.length; i++) {
        signatureBytes[i] = signatureBinary.charCodeAt(i);
      }

      formData.append(
        "signature",
        new Blob([signatureBytes], { type: "image/png" }),
        "applicant-signature.png"
      );
    }

    const response = await fetch(
      "https://formsubmit.app/f/gpgxrrf6v4",
      {
        method: "POST",
        headers: {
          "Accept": "application/json"
        },
        body: formData
      }
    );

    const result = await response.json();

    if (!response.ok || !result.ok) {
      console.error("FormSubmit error:", result);

      return Response.json(
        {
          success: false,
          message: "FormSubmit could not receive the application."
        },
        { status: 502 }
      );
    }

    return Response.json({
      success: true,
      message: "Application received successfully."
    });

  } catch (error) {
    console.error("Submission error:", error);

    return Response.json(
      {
        success: false,
        message: "Submission failed. Please try again."
      },
      { status: 500 }
    );
  }
}
