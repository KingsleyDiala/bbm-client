export default function combineDateAndTime(dateObj: Date, timeObj: Date): Date {
  // Extract the date components from the first Date object
  const year = dateObj.getFullYear();
  const month = dateObj.getMonth();
  const date = dateObj.getDate();

  // Extract the time components from the second Date object
  const hours = timeObj.getHours();
  const minutes = timeObj.getMinutes();
  const seconds = timeObj.getSeconds();

  // Create a new Date object with the combined values
  return new Date(year, month, date, hours, minutes, seconds);
}
