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
export declare const followers: (
  pressures: CityPressure[],
  size: number,
  perCitizen: number
) => Following[];
/**
 * The religion a city follows: the one with the most followers, if they're more than any other's and at least half
 *  the city. A city with no such religion follows none.
 */
export declare const majority: (
  pressures: CityPressure[],
  size: number,
  perCitizen: number
) => FoundedReligion | null;
export default followers;
