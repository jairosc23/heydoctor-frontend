export type VideoCounters = { sent: number; lost?: number; streamId?: string };
export function intervalVideoLoss(previous: VideoCounters | undefined, current: VideoCounters): number | undefined {
  if (!previous || previous.streamId !== current.streamId || previous.lost === undefined || current.lost === undefined) return undefined;
  const sent = current.sent - previous.sent, lost = current.lost - previous.lost;
  if (!Number.isFinite(sent) || !Number.isFinite(lost) || sent <= 0 || lost < 0) return undefined;
  return Math.min(1, lost / sent);
}
export type VideoTier = 0 | 1 | 2;
export function nextVideoTier(input: {tier:VideoTier; stable:number; loss?:number; rtt?:number; capacity?:number; connected:boolean}): {tier:VideoTier; stable:number} {
  const {tier,loss,rtt,capacity,connected}=input;
  if (!connected) return {tier,stable:0};
  const severe=(loss!==undefined&&loss>0.12)||(rtt!==undefined&&rtt>650)||(capacity!==undefined&&capacity<200000);
  const weak=(loss!==undefined&&loss>0.06)||(rtt!==undefined&&rtt>400)||(capacity!==undefined&&capacity<700000&&tier===0);
  if(severe||weak) return {tier:Math.min(2,tier+1) as VideoTier,stable:0};
  const evidence=loss!==undefined||rtt!==undefined||capacity!==undefined;
  const healthy=evidence&&(loss===undefined||loss<0.025)&&(rtt===undefined||rtt<250)&&(capacity===undefined||capacity>(tier===1?1100000:450000));
  const stable=healthy?input.stable+1:0;
  return stable>=2&&tier>0?{tier:(tier-1) as VideoTier,stable:0}:{tier,stable};
}
