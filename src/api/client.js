import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

const client = axios.create({
  baseURL: API_BASE_URL,
  headers: { "Content-Type": "application/json" }
});

export const getMaterialsConfig = () => client.get("/api/calculate/materials-config").then((r) => r.data);

export const calculateTrade = (trade, payload) =>
  client.post(`/api/calculate/${trade}`, payload).then((r) => r.data);

export const getRates = () => client.get("/api/boq/rates").then((r) => r.data);

export const saveRate = (rate) => client.post("/api/boq/rates", rate).then((r) => r.data);

export const deleteRate = (id) => client.delete(`/api/boq/rates/${id}`).then((r) => r.data);

export const compileBoq = (lineItems) =>
  client.post("/api/boq/compile", { lineItems }).then((r) => r.data);

export const saveProject = (project) => client.post("/api/boq/projects", project).then((r) => r.data);

export const getProjects = () => client.get("/api/boq/projects").then((r) => r.data);

export const getProject = (id) => client.get(`/api/boq/projects/${id}`).then((r) => r.data);

export const deleteProject = (id) => client.delete(`/api/boq/projects/${id}`).then((r) => r.data);

export const exportPdf = (project) =>
  client.post("/api/boq/export/pdf", project, { responseType: "blob" }).then((r) => r.data);

export const exportExcel = (project) =>
  client.post("/api/boq/export/excel", project, { responseType: "blob" }).then((r) => r.data);

export default client;
