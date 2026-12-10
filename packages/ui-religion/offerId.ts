// The id of the offer a `FoundPantheon` or `FoundReligion` stands for, which the page sends back to take it, and which
//  the worker matches to the offer standing now.
//
// The action's own `offer` key, not its value's id: the value goes to the page only as a reference, and an offer made
//  since the page was last sent the whole player, as one is each time another player founds, is a reference it can't
//  follow, so the value is missing there and its id with it. The value's id is kept for a worker from before the key.
export const offerId = (action: {
  offer?: unknown;
  value?: { id?: unknown } | null;
}): string =>
  typeof action.offer === 'string'
    ? action.offer
    : typeof action.value?.id === 'string'
    ? action.value.id
    : '';

export default offerId;
