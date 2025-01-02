export default function timeStringToDate(timeString: string) {
  const [hours, minutes] = timeString.split(':').map(Number);
  const date = new Date();

  // Set hours and minutes to the current date
  date.setHours(hours, minutes, 0, 0);

  return date;
}
