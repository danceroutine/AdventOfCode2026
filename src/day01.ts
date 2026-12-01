import { getTrimmedInputForDay, Heap, HeapInvariant } from "./utils";

type NumberFrequency = {
  number: number;
  frequency: number;
}

const maxInvariant: HeapInvariant<NumberFrequency> = (shouldBeParent, shouldBeChild) => {
  return shouldBeParent.frequency > shouldBeChild.frequency
}

const minInvariant: HeapInvariant<NumberFrequency> = (shouldBeParent, shouldBeChild) => {
  return shouldBeParent.frequency < shouldBeChild.frequency
}


const getData = () => {
  const input = getTrimmedInputForDay(1);
  const lines = input.split('\n').map((val) => Number.parseInt(val));
  return lines;
}

const getFrequencyByNumber = (numbers: number[]) => {
  const incidenceByNumber = numbers.reduce<Map<number, number>>((acc, cur) => {
    acc.set(cur, (acc.get(cur) ?? 0) + 1);
    return acc;
  }, new Map());
  return incidenceByNumber;
}

const parsedData = getData();
const frequencyByNumber = getFrequencyByNumber(parsedData);

const solveFor = (invariant: HeapInvariant<NumberFrequency>) => {
  const heap = Heap.from(
    invariant, 
    frequencyByNumber.entries(), 
    ([num, frequency]) => ({ number: num, frequency })
  );
  
  return [heap.pop(), heap.pop(), heap.pop()].reduce((acc, cur) => {
    return acc * cur.number;
  }, 1)
}

function part1(): number {
  return solveFor(maxInvariant)
}

function part2(): number {
  return solveFor(minInvariant)
}

console.log("Part 1:", part1());
console.log("Part 2:", part2());
