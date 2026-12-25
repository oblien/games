// Long work in small steps. A job is a generator, every yield is a place where the page may draw a picture.
export class Job {
  /** @param {Generator} steps @param {(result:any) => void} done */
  constructor(steps, done) {
    Object.assign(this, { steps, done, finished: false, worst: 0, spent: 0, count: 0 });
  }
  /** Work for about `ms` milliseconds. @returns {boolean} finished */
  run(ms) {
    if (this.finished) return true;
    const start = performance.now();
    let last = start;
    do {
      const { value, done } = this.steps.next(), now = performance.now();
      this.worst = Math.max(this.worst, now - last);
      this.count++;
      last = now;
      if (done) {
        this.finished = true;
        this.spent += now - start;
        this.done(value);
        return true;
      }
    } while (last - start < ms);
    this.spent += last - start;
    return false;
  }
  finish() {
    while (!this.run(1e9));
  }
  cancel() {
    this.finished = true;
    this.steps.return?.();
  }
}
