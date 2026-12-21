export class RecordOrderConflictError extends Error {
  constructor() {
    super('The approved record list changed.');
  }
}
