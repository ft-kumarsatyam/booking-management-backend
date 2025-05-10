// function getHourlyIntervals(startTime, endTime) {

//    const start = new Date(`1970-01-01T${convertTo24Hr(startTime)}:00`);
//     const end = new Date(`1970-01-01T${convertTo24Hr(endTime)}:00`);
//     const result = [];

//     while (start <= end) {
//       result.push(formatAMPM(start));
//       start.setHours(start.getHours() + 1);
//     }

//     return result;
//   }

//   // Helper: Convert 12-hour to 24-hour format
//   function convertTo24Hr(timeStr) {
//     const [time, modifier] = timeStr.split(' ');
//     let [hours, minutes] = time.split(':').map(Number);

//     if (modifier === 'PM' && hours !== 12) hours += 12;
//     if (modifier === 'AM' && hours === 12) hours = 0;

//     return `${hours.toString().padStart(2, '0')}:${minutes.toString().padStart(2, '0')}`;
//   }

//   // Helper: Format to AM/PM string
//   function formatAMPM(date) {
//     return date.toLocaleTimeString([], {
//       hour: '2-digit',
//       minute: '2-digit',
//       hour12: true
//     });
//   }

//   export { getHourlyIntervals, convertTo24Hr, formatAMPM };
//   // Example usage:
// //   console.log(getHourlyIntervals("06:00 AM", "09:00 PM"));

function getHourlyIntervals(startTime, endTime) {
  const start = new Date(`1970-01-01T${convertTo24Hr(startTime)}:00`);
  const end = new Date(`1970-01-01T${convertTo24Hr(endTime)}:00`);
  const result = [];
  const resultstart = [];
  const resultend = [];
  const allAMPM = [];
  while (start < end) {
    const from = new Date(start); // clone start
    start.setHours(start.getHours() + 1);
    const to = new Date(start);

    result.push(`${formatAMPM(from)} - ${formatAMPM(to)}`);
    resultstart.push(`${formatAMPM(from)}`);
    resultend.push(`${formatAMPM(to)}`);
  }

  allAMPM.push("result", result);
  allAMPM.push("resultstart", resultstart);
  allAMPM.push("resultend", resultend);

  const resultObject = {};
  for (let i = 0; i < allAMPM.length; i += 2) {
    resultObject[allAMPM[i]] = allAMPM[i + 1];
  }
  return resultObject;
}

// Helper: Convert 12-hour to 24-hour format
function convertTo24Hr(timeStr) {
  const [time, modifier] = timeStr.split(" ");
  let [hours, minutes] = time.split(":").map(Number);

  if (modifier === "PM" && hours !== 12) hours += 12;
  if (modifier === "AM" && hours === 12) hours = 0;

  return `${hours.toString().padStart(2, "0")}:${minutes
    .toString()
    .padStart(2, "0")}`;
}

// Helper: Format to AM/PM string
function formatAMPM(date) {
  return date.toLocaleTimeString([], {
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  });
}

function calculateAge(birthDate) {
  const birthDateObj = new Date(birthDate);
  const today = new Date();

  let age = today.getFullYear() - birthDateObj.getFullYear();

  const monthDifference = today.getMonth() - birthDateObj.getMonth();

  if (
    monthDifference < 0 ||
    (monthDifference === 0 && today.getDate() < birthDateObj.getDate())
  ) {
    age--;
  }

  return age;
}

function checkAgeLimit(dob, sport) {
  const restrictions = {
    default: 8,
    Swimming: 12,
  };

  if (!dob) return { restricted: true, warning: "Date of birth is not available. Please update the profile with a valid date of birth to proceed."};

  const age = calculateAge(dob);
  const limit = restrictions[sport] ?? restrictions.default;

  if (age <= limit) {
    return {
      restricted: true,
      warning: `${sport} is for ${limit}+ only. Try picking another sport that fits your age!`,
    };
  }

  return { restricted: false, warning: null };
}

export { checkAgeLimit, getHourlyIntervals, calculateAge, convertTo24Hr, formatAMPM };

// Example usage:
// console.log(getHourlyIntervals("06:00 AM", "09:00 PM"));
