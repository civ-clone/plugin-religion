import CityPressure from './CityPressure';
import FoundedReligion from './FoundedReligion';

/** A city's followers of one religion. */
export type Following = {
  religion: FoundedReligion;
  followers: number;
};

/**
 * How a city's `size` citizens divide among the religions pressing on it, as Civilization V divides them: each
 *  religion's share of all the pressure, beside that of no religion, which is `perCitizen` for each citizen. Whole
 *  citizens, shared out by largest remainder, so they always come to the city's size. Strongest first, and only those
 *  with any.
 */
export const followers = (
  pressures: CityPressure[],
  size: number,
  perCitizen: number
): Following[] => {
  const shares: { religion: FoundedReligion | null; value: number }[] = [
      ...pressures.map((pressure) => ({
        religion: pressure.religion(),
        value: Math.max(0, pressure.value()),
      })),
      { religion: null, value: size * perCitizen },
    ],
    total = shares.reduce((sum, share) => sum + share.value, 0),
    split = shares.map((share) => {
      const exact = total === 0 ? 0 : (size * share.value) / total;

      return {
        religion: share.religion,
        followers: Math.floor(exact),
        remainder: exact - Math.floor(exact),
      };
    }),
    left = size - split.reduce((sum, share) => sum + share.followers, 0);

  // Ties go to no religion, which comes last, and then to the stronger.
  [...split]
    .sort(
      (a, b) =>
        b.remainder - a.remainder ||
        (a.religion === null ? -1 : b.religion === null ? 1 : 0)
    )
    .slice(0, left)
    .forEach((share) => share.followers++);

  return split
    .filter(
      (share): share is Following & { remainder: number } =>
        share.religion !== null && share.followers > 0
    )
    .sort((a, b) => b.followers - a.followers)
    .map(({ religion, followers }) => ({ religion, followers }));
};

/**
 * The religion a city follows: the one with the most followers, if they're more than any other's and at least half
 *  the city. A city with no such religion follows none.
 */
export const majority = (
  pressures: CityPressure[],
  size: number,
  perCitizen: number
): FoundedReligion | null => {
  const [first, second] = followers(pressures, size, perCitizen);

  if (
    first === undefined ||
    first.followers * 2 < size ||
    (second !== undefined && second.followers === first.followers)
  ) {
    return null;
  }

  return first.religion;
};

export default followers;
