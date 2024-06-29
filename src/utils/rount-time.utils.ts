export function setSecondsToZero(date: Date): Date {
    const newDate = new Date(date);
    newDate.setSeconds(0, 0);
    return newDate;
}
