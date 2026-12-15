const INSTITUTIONAL_EMAIL_REGEX = /^[^\s@]+@([a-z0-9-]+\.)*ac\.bd$/i;

export function isInstitutionalEmail(email) {
  if (!email || typeof email !== "string") {
    return false;
  }
  return INSTITUTIONAL_EMAIL_REGEX.test(email.trim());
}

export function formatNoteDate(createdAt) {
  if (!createdAt) {
    return "Just now";
  }
  if (typeof createdAt.toDate === "function") {
    return createdAt.toDate().toLocaleString([], {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  }
  return String(createdAt);
}

export function getFirebaseErrorMessage(error) {
  const code = error?.code || "";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found") {
    return "Incorrect email or password.";
  }
  if (code === "auth/email-already-in-use") {
    return "An account with this institutional email already exists.";
  }
  if (code === "auth/weak-password") {
    return "Password must be at least 6 characters long.";
  }
  if (code === "auth/too-many-requests") {
    return "Too many attempts. Please wait a moment and try again.";
  }
  if (code === "permission-denied") {
    return "You do not have permission to access these notes. Make sure your institutional email is verified.";
  }
  return error?.message || "Something went wrong. Please try again.";
}
