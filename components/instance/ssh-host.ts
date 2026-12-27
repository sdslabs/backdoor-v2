import type { InstanceResponse } from '@/lib/types/instance';

export function instanceSSHHost(instance: InstanceResponse) {
  return process.env.NEXT_PUBLIC_SSH_HOST?.trim() || instance.hosted_address;
}
