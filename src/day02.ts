import { getTrimmedInputForDay } from "./utils";

const CYCLE = "roygbv";

const getNextIndexForWaypoint = (currentWaypoint: string, nextWaypoint: string) => {
  const a = CYCLE.indexOf(currentWaypoint);
  const b = CYCLE.indexOf(nextWaypoint);
  const dist = (b - a + CYCLE.length) % CYCLE.length || CYCLE.length;
  return dist;
};

const getData = () => {
  const input = getTrimmedInputForDay(2);
  return input.split("");
};

const rearrangeProgram = (program: string[]) => {
  return program
    .reduce(
      (acc, cur) => {
        acc.set(cur, acc.get(cur)! + 1);
        return acc;
      },
      new Map([
        ["r", 0],
        ["v", 0],
        ["b", 0],
        ["g", 0],
        ["y", 0],
        ["o", 0],
      ]),
    )
    .entries()
    .reduce((acc, [waypoint, count]) => {
      acc.push(...new Array<string>(count).fill(waypoint));
      return acc;
    }, [] as string[]);
};

const program = getData();
const part1 = (program: string[]) => {
  let totalTravel = 0;
  let currentWaypoint = "r";
  program.forEach((waypoint) => {
    totalTravel += getNextIndexForWaypoint(currentWaypoint, waypoint);
    currentWaypoint = waypoint;
  });

  return totalTravel;
};

const part2 = () => {
  return part1(rearrangeProgram(program));
};

console.log(part1(program));
console.log(part2());
