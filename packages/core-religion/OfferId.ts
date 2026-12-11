/**
 * What a founding, pantheon or enhancement question stands for, as its value: the id of its offer, and no more. Not a
 *  `DataObject`, so a client is sent it as it is (`{ offer }`), rather than as a reference to an offer it is never sent,
 *  and what the offer holds (a founded religion, a unit) stays in the game. A client names the question by this id
 *  (`id()`), which changes whenever the offer does, so one held since is refused.
 */
export class OfferId {
  readonly offer: string;

  constructor(offer: string) {
    this.offer = offer;
  }

  id(): string {
    return this.offer;
  }

  /** As a client's key for the question, which changes with the offer. */
  toJSON(): string {
    return this.offer;
  }
}

export default OfferId;
