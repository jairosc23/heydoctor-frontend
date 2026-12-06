export type ConnectionQuality =
  | 'good'
  | 'weak'
  | 'poor'
  | 'reconnecting'
  | 'failed';

export function deriveConnectionQuality(params: {
  reconnecting: boolean;
  iceConnectionState: RTCIceConnectionState | null;
  lossRatio: number;
  rttMs?: number;
  outboundBitrateBps?: number;
  videoSuspendedForNetwork: boolean;
}): ConnectionQuality {
  const {
    reconnecting,
    iceConnectionState,
    lossRatio,
    rttMs,
    videoSuspendedForNetwork,
  } = params;

  if (reconnecting) {
    return 'reconnecting';
  }

  if (iceConnectionState === 'failed') {
    return 'failed';
  }

  if (iceConnectionState === 'disconnected') {
    return 'reconnecting';
  }

  if (
    lossRatio > 0.1 ||
    (rttMs !== undefined && rttMs > 420) ||
    videoSuspendedForNetwork
  ) {
    return 'poor';
  }

  if (
    lossRatio > 0.035 ||
    (rttMs !== undefined && rttMs > 260)
  ) {
    return 'weak';
  }

  return 'good';
}
