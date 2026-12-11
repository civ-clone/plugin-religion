// The id of the offer a `FoundPantheon` or `FoundReligion` stands for, which the page sends back to take it, and which
//  the worker matches to the offer standing now.
//
// The action's own `offer` key, which its value (`OfferId`, sent as `{ offer }`) holds too. A worker from before the
//  value was the id alone sent the offer as a reference, which the page may not have followed: its id is kept for it.
export const offerId = (action: {
  offer?: unknown;
  value?: { id?: unknown; offer?: unknown } | null;
}): string =>
  typeof action.offer === 'string'
    ? action.offer
    : typeof action.value?.offer === 'string'
    ? action.value.offer
    : typeof action.value?.id === 'string'
    ? action.value.id
    : '';

export default offerId;
