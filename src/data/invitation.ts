export interface InvitationConfig {
  childName: string;
  headlineTop: string;
  headlineMain: string;
  kicker: string;
  celebrationLine: string;
  dateDisplay: string;
  timeDisplay: string;
  venueLine: string;
  eventTitle: string;
  eventDescription: string;
  eventLocationFull: string;
  eventStartIso: string;
  eventEndIso: string;
  hostNote: string;
}

export const invitation: InvitationConfig = {
  childName: "Blair Ajax",
  headlineTop: "wild",
  headlineMain: "ONE",
  kicker: "PLEASE JOIN US TO CELEBRATE",
  celebrationLine: "Blair Ajax's 1st Birthday",
  dateDisplay: "JAN 15",
  timeDisplay: "AT 4 PM",
  venueLine: "1234 AMAZON LANE, JUNGLE, MT",
  eventTitle: "Blair Ajax's 1st Birthday — Wild One",
  eventDescription:
    "Join us as we celebrate Blair Ajax turning one! Expect safari treats, cake, and wild fun.",
  eventLocationFull: "1234 Amazon Lane, Jungle, MT",
  eventStartIso: "2027-01-15T16:00:00",
  eventEndIso: "2027-01-15T19:00:00",
  hostNote: "Update src/data/invitation.ts anytime to customize date, time, and venue.",
};
