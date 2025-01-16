interface TimeObject {
  id: number;
  value: string;
}
/**
 * Generates an array of times (HH:mm) within a specified range.
 * Takes input of minutes which it time difference.
 * Default time difference = 15
 *
 * @param fromTime - The start time in 'HH:mm' format.
 * @param tillTime - The end time in 'HH:mm' format.
 * @param difference - The interval in minutes.
 * @returns A array of object with id and value in 'HH:mm' format.
 */
export const generateTimes = (
  difference: number = 15,
  fromTime: string = '00:00',
  tillTime: string = '23:45'
): TimeObject[] => {
  const times: TimeObject[] = [];
  let id = 0;

  const [fromHour, fromMinute] = fromTime.split(':').map(Number);
  const [tillHour, tillMinute] = tillTime.split(':').map(Number);

  let currentHour = fromHour;
  let currentMinute = fromMinute;

  while (
    currentHour < tillHour ||
    (currentHour === tillHour && currentMinute <= tillMinute)
  ) {
    const formattedHour = currentHour.toString().padStart(2, '0');
    const formattedMinute = currentMinute.toString().padStart(2, '0');
    times.push({ id: id++, value: `${formattedHour}:${formattedMinute}` });

    currentMinute += difference;
    if (currentMinute >= 60) {
      currentMinute -= 60;
      currentHour++;
    }
  }

  return times;
};
