type Timed = { start: string; end: string };

export const toMinutes = (time: string) => {
  const [h, m] = time.split(":").map(Number);
  return h * 60 + m;
};

export function hourRange(classes: Timed[]): [number, number] {
  let first = 7;
  let last = 17;
  for (const c of classes) {
    first = Math.min(first, Math.floor(toMinutes(c.start) / 60));
    last = Math.max(last, Math.ceil(toMinutes(c.end) / 60));
  }
  return [first, last];
}

export function placeInLanes(classes: Timed[]): { lane: number; lanes: number }[] {
  const order = classes.map((_, i) => i).sort((a, b) => toMinutes(classes[a].start) - toMinutes(classes[b].start));
  const out: { lane: number; lanes: number }[] = classes.map(() => ({
    lane: 0,
    lanes: 1,
  }));
  let group: number[] = [];
  let laneEnds: number[] = [];
  let groupEnd = -1;

  const closeGroup = () => {
    for (const i of group) out[i].lanes = laneEnds.length;
    group = [];
    laneEnds = [];
  };

  for (const i of order) {
    const start = toMinutes(classes[i].start);
    const end = toMinutes(classes[i].end);
    if (start >= groupEnd) {
      closeGroup();
      groupEnd = end;
    } else {
      groupEnd = Math.max(groupEnd, end);
    }
    let lane = laneEnds.findIndex((laneEnd) => laneEnd <= start);
    if (lane === -1) lane = laneEnds.push(end) - 1;
    else laneEnds[lane] = end;
    out[i].lane = lane;
    group.push(i);
  }
  closeGroup();
  return out;
}
