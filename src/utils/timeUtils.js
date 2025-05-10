export const timeToMinutes = (time, period) => {
  let [hours, minutes] = time.split(":").map(Number);
  if (period === "PM" && hours !== 12) hours += 12;
  if (period === "AM" && hours === 12) hours = 0;
  return hours * 60 + minutes;
};

export const minutesToTime = (totalMinutes) => {
  const hours24 = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;
  const period = hours24 >= 12 ? "PM" : "AM";
  const hours12 = hours24 % 12 === 0 ? 12 : hours24 % 12;
  return {
    time: `${hours12}:${minutes.toString().padStart(2, "0")}`,
    period,
  };
};

export default function formatDateShort(dateString) {
  const date = new Date(dateString);
  const day = date.getDate();
  const month = date.toLocaleString('en-US', { month: 'short' });
  const year = date.getFullYear();
  return `${day} ${month}, ${year}`;
}


export const generateTimeSlots = (startTime, startPeriod, endTime, endPeriod, interval) => {
  const start = timeToMinutes(startTime, startPeriod);
  const end = timeToMinutes(endTime, endPeriod);
  const slots = [];
  const resultstart = [];
  const resultend = [];
  const allAMPM = [];
  for (let i = start; i + interval <= end; i += interval) {
    const startObj = minutesToTime(i);
    const endObj = minutesToTime(i + interval);
    resultstart.push(`${startObj.time} ${startObj.period}`);
    resultend.push(`${endObj.time} ${endObj.period}`);
  }

  // allAMPM.push('result', result);
  allAMPM.push('resultstart', resultstart);
  allAMPM.push('resultend', resultend);

  const resultObject = {};
  for (let i = 0; i < allAMPM.length; i += 2) {
    resultObject[allAMPM[i]] = allAMPM[i + 1];
  }
  
  return resultObject;
  // return slots;
};
