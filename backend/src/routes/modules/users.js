import { Router } from "express";

const sampleUsers = [
  { id: 1, fullName: "Aissatou Ndiaye", role: "Usager", email: "aissatou@example.com" },
  { id: 2, fullName: "Mamadou Diop", role: "AdminMinistere", email: "m.diop@ministere.sn" },
];

export const usersRouter = Router();

usersRouter.get("/me", (_request, response) => {
  response.json({
    id: 1,
    fullName: "Aissatou Ndiaye",
    role: "Usager",
    email: "aissatou@example.com",
  });
});

usersRouter.get("/", (_request, response) => {
  response.json(sampleUsers);
});
