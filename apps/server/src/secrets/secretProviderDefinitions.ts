import type { SecretProviderDriver } from "@purecode/secret-provider-core/server/driver";
import { builtInSecretProviderDefinitions } from "@purecode/secret-provider-definitions/registry";

export const BUILT_IN_SECRET_PROVIDER_DRIVER_LIST: ReadonlyArray<SecretProviderDriver> = [];

export const secretProviderDefinitions = builtInSecretProviderDefinitions;
