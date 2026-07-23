export function validateEnv(
  config: Record<string, unknown>,
): Record<string, unknown> {
  const required = [
    'DATABASE_HOST',
    'DATABASE_PORT',
    'DATABASE_USERNAME',
    'DATABASE_PASSWORD',
    'DATABASE_NAME',
  ];

  for (const key of required) {
    if (
      config[key] === undefined ||
      config[key] === null ||
      config[key] === ''
    ) {
      throw new Error(`Missing required environment variable: ${key}`);
    }
  }

  return config;
}
