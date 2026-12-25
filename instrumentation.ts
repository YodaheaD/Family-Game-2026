export async function register() {
  if (process.env.NEXT_RUNTIME === "nodejs") {
    const { ensureStorage } = await import("./lib/storage");
    try {
      await ensureStorage();
    } catch (error) {
      console.warn(
        "Storage was not ready at startup. Tables and the photo container will be created on first use.",
        error,
      );
    }
  }
}
