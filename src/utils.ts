import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");

export function getTrimmedInputForDay(day: number): string {
  const padded = String(day).padStart(2, "0");
  return readFileSync(join(root, "inputs", `day${padded}.txt`), "utf8").trimEnd();
}


export type HeapInvariant<T> = (shouldBeParent: T, shouldBeChild: T) => boolean;



export class Heap<T> {
  #heap: T[] = []

  constructor(private readonly invariant: HeapInvariant<T>) {}

  static from = <T, TInput>(
    heapInvariant: HeapInvariant<T>,
    iterable: Iterable<TInput>,
    toT: (entry: TInput) => T,
  ) => {
    const heap = new Heap(heapInvariant);
    for (const entry of iterable) {
      heap.#heap.push(toT(entry));
    }
    heap.#build();
    return heap;
  };
  
  #build() {
    for (let i = Math.floor(this.#heap.length / 2) - 1; i >= 0; i--) {
      this.#heapifyDown(i);
    }
  }

  insert(value: T) {
    this.#heap.push(value);
    let index = this.#heap.length - 1;
    this.#heapifyUp(index)
  }

  pop(): T {
    if (!this.#heap.length) {
      throw new Error('Empty heap, nothing to pop')
    }
    const index = 0;
    const value = this.#heap[index];
    this.#heap[index] = this.#heap[this.#heap.length - 1];
    this.#heap.pop();

    if (this.#heap.length <= 1) {
      return value;
    };

    this.#heapifyDown(index);
    return value;
  }

  #heapifyUp(index: number) {
    while (index > 0 && !this.invariant(this.#heap[Math.floor((index - 1) / 2)], this.#heap[index])) { 
      [this.#heap[index], this.#heap[Math.floor((index - 1) / 2)]] = [this.#heap[Math.floor((index - 1) / 2)], this.#heap[index]];
      index = Math.floor((index - 1) / 2);
    }
  }

  #heapifyDown(index: number) {
    while (true) {
      let leftChildIndex = 2 * index + 1;
      let rightChildIndex = 2 * index + 2;
      let shouldBeParent = index;

      if (leftChildIndex < this.#heap.length && !this.invariant(this.#heap[shouldBeParent], this.#heap[leftChildIndex])) {
        shouldBeParent = leftChildIndex;
      }
      if (rightChildIndex < this.#heap.length && !this.invariant(this.#heap[shouldBeParent], this.#heap[rightChildIndex])) {
        shouldBeParent = rightChildIndex;
      }

      if (shouldBeParent === index) {
        break;
      } 
      let temp = this.#heap[index];
      this.#heap[index] = this.#heap[shouldBeParent];
      this.#heap[shouldBeParent] = temp;
      index = shouldBeParent;
    }
  }
}
