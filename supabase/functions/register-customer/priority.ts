// A public visitor's own "walk-in" claim never buys queue priority. Priority
// is granted only when an active staff member is signed in on the device.
export const priorityFor = (walkInFlag: boolean, submittedByActiveStaff: boolean): string =>
  walkInFlag && submittedByActiveStaff ? "walk_in_priority" : "normal";
