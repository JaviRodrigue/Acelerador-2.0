export interface Observation {
  id: string;
  author: {
    id: string;
    firstName: string;
    lastName:string;
  };
  message: string;
  createdAt: string;
}

export interface Followup {
  id: string;
  team: {
    id: string;
    name: string;
  };
  observations: Observation[];
}
